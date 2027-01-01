import { useState } from "react";
import { useRouter } from "next/navigation";
import { useAuth } from "@/features/auth/use-auth";
import { useMutation } from "@tanstack/react-query";
import { createWish } from "@/lib/api";
import { saveWishToken } from "@/lib/wish-tokens";
import { trackWishCreated } from "@/lib/analytics";
import { insights } from "@/lib/insights";
import { quickChoiceId, wishTheme } from "../lib/custom-wish";
import { clearDraft } from "../lib/draft-storage";
import type { BuilderState } from "../types";

interface Created {
  url: string;
  slug: string;
  expiresAt?: string;
}

export function useGenerateWish(onCreated: (created: Created) => void) {
  const [error, setError] = useState("");
  const router = useRouter();
  const { expireSession } = useAuth();

  const mutation = useMutation({
    mutationFn: (payload: BuilderState) => {
      setError("");
      return createWish(payload);
    },
    onSuccess: (data, variables) => {
      // Here and not in the component: it also runs if the builder was left meanwhile.
      clearDraft();
      const theme = wishTheme(variables);
      saveWishToken(data.slug, data.deleteToken, {
        recipientName: variables.recipientName.trim(),
        occasion: variables.occasion,
        templateId: variables.templateId,
        expiresAt: data.expiresAt,
        theme,
      });
      onCreated({ url: data.url, slug: data.slug, expiresAt: data.expiresAt });
      trackWishCreated({
        occasion: variables.occasion,
        template: variables.templateId,
        ...(theme && {
          custom: {
            choice: quickChoiceId(theme.occasionName),
            palette: theme.palette,
            effect: theme.effect,
            font: theme.font,
          },
        }),
      });
    },
    onError: (err) => {
      if (err.message === "UNAUTHORIZED") {
        expireSession();
        router.replace("/signin?next=%2Fbuild");
        return;
      }
      insights.problem("create_failed");
      setError(err.message || "An error occurred while creating your Wishlet.");
    },
  });

  return { generate: mutation.mutate, isPending: mutation.isPending, error };
}
