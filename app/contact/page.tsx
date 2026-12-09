"use client";

import { useState } from "react";
import Link from "next/link";
import { FieldValues, useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { z } from "zod";
import axios from "axios";
import { Toaster, toast } from "react-hot-toast";
import dynamic from "next/dynamic";
import animationData from "@/public/lottie/message.json";

const Lottie = dynamic(() => import("lottie-react"), { ssr: false });

const messageSchema = z.object({
  name: z.string().min(3, "Name should be at least three characters"),
  email: z.string().email("Enter a valid email address"),
  message: z.string().min(1, "Please enter a message"),
});

type TmessageSchema = z.infer<typeof messageSchema>;

const Contact = () => {
  const [disabled, setIsDisabled] = useState(false);

  const {
    handleSubmit,
    register,
    formState: { errors },
    reset,
  } = useForm<TmessageSchema>({
    resolver: zodResolver(messageSchema),
  });

  const onSubmit = async (data: FieldValues) => {
    setIsDisabled(true);
    try {
      await axios.post("/api/messages", data);
      toast.success("Message sent");
    } catch (error) {
      toast.error("Could not send message");
    } finally {
      setIsDisabled(false);
      reset();
    }
  };

  return (
    <main className="bg-background min-h-screen py-10 pt-4">
      <div className="w-full mx-auto space-y-8 pb-12 box-border">
        <Toaster position="top-right" />

        <header className="space-y-4">
          <div className="flex flex-col gap-2">
            <p className="text-sm font-medium uppercase tracking-wider text-blue-600 dark:text-blue-400">
              Contact
            </p>
            <h1 className="text-4xl md:text-5xl font-bold tracking-tight text-foreground inline-flex items-center gap-2 flex-wrap">
              Send me a{" "}
              <span className="text-blue-600 dark:text-blue-400">message</span>
              <Lottie
                animationData={animationData}
                className="h-10 w-10 md:h-12 md:w-12"
                aria-hidden="true"
              />
            </h1>
            <p className="text-base md:text-lg text-muted-foreground max-w-2xl leading-relaxed">
              I am open to new opportunities and collaborations. If you have a
              question or want to work together, send a message below.
            </p>
          </div>
          <div className="w-full content-divider pt-2" />
        </header>

        <form
          onSubmit={handleSubmit(onSubmit)}
          className="flex max-w-2xl flex-col gap-4"
        >
          <div className="space-y-1.5">
            <label htmlFor="name" className="text-sm font-medium text-foreground">
              Name
            </label>
            <input
              {...register("name")}
              id="name"
              type="text"
              autoComplete="name"
              placeholder="Your name"
              className="w-full rounded-md border border-border bg-input px-4 py-3 text-foreground placeholder:text-muted-foreground focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-blue-500"
            />
            {errors.name ? (
              <p className="text-sm text-red-500">{errors.name.message}</p>
            ) : null}
          </div>

          <div className="space-y-1.5">
            <label
              htmlFor="email"
              className="text-sm font-medium text-foreground"
            >
              Email
            </label>
            <input
              {...register("email")}
              id="email"
              type="email"
              autoComplete="email"
              placeholder="you@example.com"
              className="w-full rounded-md border border-border bg-input px-4 py-3 text-foreground placeholder:text-muted-foreground focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-blue-500"
            />
            {errors.email ? (
              <p className="text-sm text-red-500">{errors.email.message}</p>
            ) : null}
          </div>

          <div className="space-y-1.5">
            <label
              htmlFor="message"
              className="text-sm font-medium text-foreground"
            >
              Message
            </label>
            <textarea
              {...register("message")}
              id="message"
              placeholder="What would you like to talk about?"
              className="h-48 w-full resize-y rounded-md border border-border bg-input px-4 py-3 text-foreground placeholder:text-muted-foreground focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-blue-500"
            />
            {errors.message ? (
              <p className="text-sm text-red-500">{errors.message.message}</p>
            ) : null}
          </div>

          <div className="flex flex-col gap-4 pt-1 sm:flex-row sm:items-center sm:justify-between">
            <button
              disabled={disabled}
              type="submit"
              className="inline-flex min-h-11 items-center justify-center rounded-md bg-blue-600 px-5 py-2 text-sm font-medium text-white transition-colors hover:bg-blue-700 disabled:cursor-not-allowed disabled:bg-muted disabled:text-muted-foreground cursor-pointer"
            >
              {disabled ? "Sending…" : "Send message"}
            </button>

            <p className="text-sm text-muted-foreground">
              Prefer email?{" "}
              <Link
                href="mailto:reinhardtlagat@gmail.com"
                className="text-link hover:underline cursor-pointer"
              >
                reinhardtlagat@gmail.com
              </Link>
            </p>
          </div>
        </form>
      </div>
    </main>
  );
};

export default Contact;
