"use client";

import { useState, useTransition } from "react";
import { zodResolver } from "@hookform/resolvers/zod";
import { useForm } from "react-hook-form";
import { z } from "zod";
import { Loader2, Mail, Share2 } from "lucide-react";

import { Button } from "@/components/ui/button";
import {
  Card,
  CardContent,
  CardDescription,
  CardFooter,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import {
  Form,
  FormControl,
  FormDescription,
  FormField,
  FormItem,
  FormLabel,
  FormMessage,
} from "@/components/ui/form";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { useToast } from "@/hooks/use-toast";
import { handleGenerateSummary } from "./actions";

const formSchema = z.object({
  transcript: z.string().min(20, {
    message: "Transcript must be at least 20 characters.",
  }),
  customPrompt: z.string().min(5, {
    message: "Prompt must be at least 5 characters.",
  }),
});

export default function ScribeSharePage() {
  const [summary, setSummary] = useState("");
  const [recipientEmail, setRecipientEmail] = useState("");
  const [isPending, startTransition] = useTransition();
  const { toast } = useToast();

  const form = useForm<z.infer<typeof formSchema>>({
    resolver: zodResolver(formSchema),
    defaultValues: {
      transcript: "",
      customPrompt: "Summarize in bullet points for executives",
    },
  });

  async function onSubmit(values: z.infer<typeof formSchema>) {
    startTransition(async () => {
      const result = await handleGenerateSummary(values);
      if (result.success) {
        setSummary(result.summary);
        toast({
          title: "Success!",
          description: "Your summary has been generated.",
        });
      } else {
        toast({
          variant: "destructive",
          title: "Uh oh! Something went wrong.",
          description: result.error,
        });
      }
    });
  }

  const handleShare = () => {
    if (!recipientEmail) {
      toast({
        variant: "destructive",
        title: "Recipient email is missing.",
        description: "Please enter an email address to share the summary.",
      });
      return;
    }

    const subject = encodeURIComponent("Meeting Summary from ScribeShare");
    const body = encodeURIComponent(summary);
    window.location.href = `mailto:${recipientEmail}?subject=${subject}&body=${body}`;
  };

  return (
    <main className="flex min-h-screen flex-col items-center p-4 sm:p-8 md:p-12">
      <div className="w-full max-w-4xl space-y-8">
        <header className="text-center">
          <h1 className="font-headline text-4xl font-bold tracking-tight text-primary sm:text-5xl md:text-6xl">
            ScribeShare
          </h1>
          <p className="mt-4 text-lg text-muted-foreground sm:text-xl">
            Upload your transcript, provide a prompt, and let AI do the rest.
          </p>
        </header>

        <Card className="shadow-lg">
          <CardHeader>
            <CardTitle className="font-headline">Create Your Summary</CardTitle>
            <CardDescription>
              Enter the transcript and your custom instructions below.
            </CardDescription>
          </CardHeader>
          <CardContent>
            <Form {...form}>
              <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-6">
                <FormField
                  control={form.control}
                  name="transcript"
                  render={({ field }) => (
                    <FormItem>
                      <FormLabel>Transcript</FormLabel>
                      <FormControl>
                        <Textarea
                          placeholder="Paste your meeting notes or call transcript here..."
                          className="min-h-[200px] resize-y"
                          {...field}
                        />
                      </FormControl>
                      <FormDescription>
                        The full text you want to summarize.
                      </FormDescription>
                      <FormMessage />
                    </FormItem>
                  )}
                />
                <FormField
                  control={form.control}
                  name="customPrompt"
                  render={({ field }) => (
                    <FormItem>
                      <FormLabel>Custom Prompt</FormLabel>
                      <FormControl>
                        <Input
                          placeholder="e.g., Highlight only action items"
                          {...field}
                        />
                      </FormControl>
                      <FormDescription>
                        Your instructions for the AI summarizer.
                      </FormDescription>
                      <FormMessage />
                    </FormItem>
                  )}
                />
                 <Button type="submit" disabled={isPending} className="w-full bg-accent text-accent-foreground hover:bg-accent/90 sm:w-auto">
                  {isPending ? (
                    <>
                      <Loader2 className="mr-2 h-4 w-4 animate-spin" />
                      Generating...
                    </>
                  ) : (
                    "Generate Summary"
                  )}
                </Button>
              </form>
            </Form>
          </CardContent>
        </Card>

        {summary && (
          <Card className="shadow-lg">
            <CardHeader>
              <CardTitle className="font-headline">Generated Summary</CardTitle>
              <CardDescription>
                Review, edit, and share your summary.
              </CardDescription>
            </CardHeader>
            <CardContent>
              <Textarea
                value={summary}
                onChange={(e) => setSummary(e.target.value)}
                className="min-h-[250px] resize-y"
                aria-label="Editable summary"
              />
            </CardContent>
            <CardFooter className="flex flex-col items-start gap-4 sm:flex-row sm:items-center sm:justify-between">
              <div className="flex w-full flex-grow items-center gap-2">
                 <Mail className="h-5 w-5 text-muted-foreground" />
                 <Input
                    type="email"
                    placeholder="recipient@example.com"
                    value={recipientEmail}
                    onChange={(e) => setRecipientEmail(e.target.value)}
                    className="flex-grow"
                    aria-label="Recipient Email"
                  />
              </div>
              <Button onClick={handleShare} variant="outline" className="w-full sm:w-auto">
                <Share2 className="mr-2 h-4 w-4" />
                Share via Email
              </Button>
            </CardFooter>
          </Card>
        )}
      </div>
    </main>
  );
}
