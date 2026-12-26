# KindCare brand guide

## Brand foundation

**KindCare** is a SkillBinder LLC product for supportive companionship and household care coordination. It should feel calm, capable, human, and respectful—never clinical, infantilizing, or overly sentimental.

The brand promise is simple: help people feel more connected and supported in everyday care.

## Primary tagline

> More connection. More kindness. More peace of mind.

Use the primary tagline in website hero sections, social profiles, launch material, and brand-forward communications. Avoid pairing it with clinical, monitoring, or emergency-service claims.

## Logo

The primary logo is the hands-and-spark mark with the `KindCare` wordmark. The current artwork is Glenn's approved logo of Dec 26, 2026 (navy and teal hands, coral spark, navy serif wordmark).

- Source artwork: `~/workspace/kindcare/logo/kindcare-new-lockup-colour.png` (full lockup) and `kindcare-new-mark.png` (symbol alone); a navy lockup and a clean white lockup live alongside them in the same folder.
- In this codebase the artwork is embedded, exactly as supplied, in `src/assets/brand/logo-data.ts` and rendered by `src/components/brand/brand-mark.tsx`; the favicon (`src/app/icon.svg`), Apple icon (`src/app/apple-icon.tsx`), manifest icons (`/api/brand/icon/<size>`) and the social share image (`src/app/opengraph-image.tsx`) all derive from the same embedded artwork.
- Symbol: two open hands gently holding a coral spark.
- Meaning: trusted support, connection, and attentive care.
- Use the complete logo for website headers and social profile covers. Use the hands symbol alone for avatars and app icons.

Keep clear space around the mark equal to the height of the dot over the `i`. Never stretch, skew, rotate, outline, recolor, or redraw the logo; always place it at its native aspect ratio. Do not place it on busy photography or add additional symbols.

## Color palette

| Role | Color | Hex |
| --- | --- | --- |
| Trust navy | Deep blue | `#0B4A86` |
| Care teal | Bright teal | `#10C1B5` |
| Warm spark | Coral | `#FF724F` |
| Soft mist | Pale teal | `#E8F7F4` |
| Ink | Charcoal navy | `#13233D` |
| Cloud | Off-white | `#F8FBFA` |

Use navy for primary text and authority, teal for positive actions and connection, and coral sparingly for warmth, alerts, or focal accents.

## Typography

- Headings: a warm, highly legible serif such as **Source Serif 4**.
- Interface and body: **Inter** or another clear humanist sans-serif.
- Prioritize large type, generous spacing, strong contrast, and plain language.

## Voice

Write with warmth, clarity, and dignity. Use direct, supportive language such as “You’re in control,” “Talk to someone you trust,” and “Let’s take the next step together.”

Avoid clinical claims, promises of monitoring, emergency-dispatch language, or language that makes the supported person sound passive.

## Ownership and legal language

Use this standard line in footers, support material, and social profiles:

> KindCare is a SkillBinder LLC product.

Use this safety statement where relevant:

> KindCare supports companionship and household care coordination. It is not medical advice, medical monitoring, or emergency dispatch.

## Customer support

Use this number in footers, account help, and support material:

> Customer support: (239) 688-2440

Link it as `tel:+12396882440`. Make clear that support cannot provide medical advice or dispatch emergency services.
