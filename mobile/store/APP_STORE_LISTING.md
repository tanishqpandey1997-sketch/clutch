# Clutch: App Store listing

Paste these into App Store Connect → your app → **App Information** and **iOS App → 1.0 Prepare for Submission**.

## App Information
| Field | Value |
|---|---|
| Name (30 max) | `Clutch: Hold It, Skip It` |
| Subtitle (30 max) | `FOMO, but for saving` |
| Bundle ID | `studio.tanisqpandey.clutch` |
| SKU | `clutch-ios-001` |
| Primary category | Finance |
| Secondary category | Lifestyle |
| Content rights | Does not contain third-party content |
| Age rating | 4+ (answer "None" to every question) |
| Price | Free |

## Version 1.0
**Promotional text** (170 max)
```text
Before you tap Buy, tap Hold. See the real price in hours of grind, skip it to stack your Stash, and keep your Clutch Score above 75.
```

**Description**
```text
Clutch is a savings app for people who'd rather skip than save.

Saving has no deadline and nothing to lose, so it never happens. Clutch gives it both.

HOLD IT
Put any buy on a 24, 48 or 72 hour hold. Clutch shows what it really costs in hours of your work, and what that money would be worth in 5 years. We'll ping you when your hold is up.

SKIP IT
Skip the buy and the amount counts toward your Stash. Every ₹20 you skip earns a Clutch coin.

STAY ABOVE 75
Your Clutch Score is the share of buys you skipped this month. Stay at 75 or above and your weekly drops and month-end bonus stay unlocked. Dip under and they freeze.

SAVE WITH YOUR SQUAD
Start a goal like a Goa trip, invite friends with a code, and see who's locked in and who's slacking. Nudge each other in the squad chat.

Clutch is a tracker: it never holds or moves your money. When you skip something, move the cash to your savings account or UPI wallet yourself.

Sign in with Apple or email. Delete your account any time from your profile.
```

**Keywords** (100 max, no spaces after commas)
```text
savings,budget,money,impulse,spending,tracker,saving goals,fomo,genz,squad,no spend,frugal,habit
```

| Field | Value |
|---|---|
| Support URL | https://clutch-app-nine-pink.vercel.app/support.html |
| Marketing URL | https://clutch-app-nine-pink.vercel.app |
| Privacy Policy URL | https://clutch-app-nine-pink.vercel.app/privacy.html |
| Copyright | `2026 Tanisq Pandey` |
| Screenshots (6.9") | `store/screenshots/1-onboarding.png` … `5-rewards.png` (1320×2868) |

## App Review information
- **Sign-in required:** Yes. Create a review account in the app (email + password) and give Apple its email and password here, or tell reviewers to tap **Try demo** on the sign-in screen.
- **Notes:**
```text
Clutch is a savings tracker. It does not connect to bank accounts, hold funds or move money. "Skip & stash" only logs the amount. Reviewers can tap "Try demo" on the sign-in screen to explore with sample data, or sign in with the review account above. Account deletion: profile picture → Delete account.
```

## App Privacy ("nutrition label")
Answer **Yes, we collect data**, then select:

| Data type | Linked to user | Used for tracking | Purpose |
|---|---|---|---|
| Contact Info → Name | Yes | No | App Functionality |
| Contact Info → Email Address | Yes | No | App Functionality |
| User Content → Other User Content (holds, squad messages) | Yes | No | App Functionality |
| Identifiers → User ID | Yes | No | App Functionality |

Everything else: **Not collected**. No tracking.

## Export compliance
`ITSAppUsesNonExemptEncryption` is already set to `false` in app.json (Clutch only uses standard HTTPS), so App Store Connect won't ask.
