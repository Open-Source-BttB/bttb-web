"use client";

import { Button } from "@/ui-components/button";
import { Card } from "@/ui-components/card";
import { Text } from "@/ui-components/text";
import { Heading } from "@/ui-components/heading";
import { useState } from "react";
import {
  features,
  emailMagicLinkContent,
  heroContent,
  authenticatedContent,
  nonAuthenticatedContent,
  type Feature,
} from "@/data";

// Mock authentication state - in real app this would come from context/state
const isAuthenticated = false; // Change to true to see authenticated version

function EmailConfirmationCard({
  email,
  onResend,
  onGoBack,
}: {
  email: string;
  onResend: () => void;
  onGoBack: () => void;
}) {
  return (
    <Card className={`p-8 ${emailMagicLinkContent.theme.background}`}>
      <div className="text-center space-y-6">
        <div className="flex justify-center">
          <div
            className={`w-16 h-16 ${emailMagicLinkContent.theme.iconBg} rounded-full flex items-center justify-center`}
          >
            <svg
              className={`w-8 h-8 ${emailMagicLinkContent.icon.color}`}
              fill="none"
              stroke="currentColor"
              viewBox="0 0 24 24"
            >
              <path
                strokeLinecap="round"
                strokeLinejoin="round"
                strokeWidth={2}
                d={emailMagicLinkContent.icon.svgPath}
              />
            </svg>
          </div>
        </div>

        <div>
          <Heading level={2} className="text-2xl font-bold text-gray-900 mb-2">
            {emailMagicLinkContent.title}
          </Heading>
          <Text className="text-lg text-gray-600">
            {emailMagicLinkContent.description}{" "}
            <span className="font-semibold text-gray-900">{email}</span>
          </Text>
        </div>

        <div className="bg-yellow-50 border border-yellow-200 rounded-lg p-4">
          <div className="flex items-center justify-center space-x-2 text-yellow-800">
            <svg
              className="w-5 h-5"
              fill="none"
              stroke="currentColor"
              viewBox="0 0 24 24"
            >
              <path
                strokeLinecap="round"
                strokeLinejoin="round"
                strokeWidth={2}
                d="M12 8v4l3 3m6-3a9 9 0 11-18 0 9 9 0 0118 0z"
              />
            </svg>
            <Text className="text-sm">
              It might take a few minutes to arrive. Be sure to check your spam
              folder!
            </Text>
          </div>
        </div>

        <div className="flex flex-col sm:flex-row gap-3 justify-center">
          <Button onClick={onResend} outline className="text-base px-6 py-2">
            Resend Email
          </Button>
          <Button onClick={onGoBack} className="text-base px-6 py-2">
            Go Back
          </Button>
        </div>
      </div>
    </Card>
  );
}

function EmailInputCard({ onSubmit }: { onSubmit: (email: string) => void }) {
  const [email, setEmail] = useState("");
  const [isLoading, setIsLoading] = useState(false);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!email || isLoading) return;

    setIsLoading(true);

    // Simulate API call
    await new Promise((resolve) => setTimeout(resolve, 1000));

    onSubmit(email);
    setIsLoading(false);
  };

  return (
    <Card className="p-6 bg-white border-2 border-gray-200">
      <div className="text-center">
        <Heading level={2} className="text-xl font-semibold text-gray-900 mb-3">
          {nonAuthenticatedContent.title}
        </Heading>
        <Text className="text-gray-600 mb-6">
          {nonAuthenticatedContent.description}
        </Text>

        <form onSubmit={handleSubmit} className="space-y-4">
          <div>
            <input
              type="email"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              placeholder="Enter your email address"
              className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500 text-base"
              required
              disabled={isLoading}
            />
          </div>
          <Button
            type="submit"
            className="w-full text-lg px-8 py-3"
            disabled={isLoading || !email}
          >
            {isLoading ? "Sending..." : nonAuthenticatedContent.ctaTitle}
          </Button>
        </form>
      </div>
    </Card>
  );
}

export default function Home() {
  const [showConfirmation, setShowConfirmation] = useState(false);
  const [submittedEmail, setSubmittedEmail] = useState("");

  const handleEmailSubmit = (email: string) => {
    setSubmittedEmail(email);
    setShowConfirmation(true);
  };

  const handleResendEmail = () => {
    // In a real app, this would trigger another API call
    console.log("Resending email to:", submittedEmail);
  };

  const handleGoBack = () => {
    setShowConfirmation(false);
    setSubmittedEmail("");
  };

  return (
    <div className="space-y-8">
      {/* Hero Section */}
      <section className="text-center py-8">
        <Heading level={1} className="text-3xl font-bold text-gray-900 mb-4">
          {heroContent.title}
        </Heading>
        <Text className="text-lg text-gray-600 mb-6 max-w-2xl mx-auto">
          {heroContent.description}
        </Text>
      </section>

      {/* Authentication-aware content */}
      {isAuthenticated ? (
        /* Authenticated user content */
        <div className="space-y-6">
          {/* CTA Block */}
          <Card className="p-6 bg-blue-50 border-blue-200">
            <div className="text-center">
              <Heading
                level={2}
                className="text-xl font-semibold text-blue-900 mb-3"
              >
                {authenticatedContent.title}
              </Heading>
              <Text className="text-blue-700 mb-4">
                {authenticatedContent.description}
              </Text>
              <Button
                href="/workout"
                color="blue"
                className="text-lg px-8 py-3"
              >
                {authenticatedContent.ctaTitle}
              </Button>
            </div>
          </Card>
        </div>
      ) : (
        /* Non-authenticated user content */
        <div className="space-y-6">
          {showConfirmation ? (
            <EmailConfirmationCard
              email={submittedEmail}
              onResend={handleResendEmail}
              onGoBack={handleGoBack}
            />
          ) : (
            <EmailInputCard onSubmit={handleEmailSubmit} />
          )}
        </div>
      )}

      {/* Features Section */}
      <section className="space-y-16 py-8">
        {features.map((feature: Feature) => (
          <div
            key={feature.id}
            className="flex flex-col gap-8 items-center text-center"
          >
            <div
              className={`${feature.theme.background} rounded-lg p-8 flex items-center justify-center`}
            >
              <div
                className={`w-32 h-32 ${feature.theme.iconBg} rounded-full flex items-center justify-center`}
              >
                <svg
                  className={`w-16 h-16 ${feature.icon.color}`}
                  fill="none"
                  stroke="currentColor"
                  viewBox="0 0 24 24"
                >
                  <path
                    strokeLinecap="round"
                    strokeLinejoin="round"
                    strokeWidth={2}
                    d={feature.icon.svgPath}
                  />
                </svg>
              </div>
            </div>
            <div>
              <Heading
                level={3}
                className="text-2xl font-bold text-gray-900 mb-4"
              >
                {feature.title}
              </Heading>
              <Text className="text-gray-600 leading-relaxed">
                {feature.description}
              </Text>
            </div>
          </div>
        ))}
      </section>
    </div>
  );
}
