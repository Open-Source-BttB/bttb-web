# Google Analytics Integration

This document explains how Google Analytics is integrated into the bttb.ai application.

## Configuration

Google Analytics is configured in `src/config/environment.ts` and is enabled for staging and production environments only.

### Meta Pixel

Meta Pixel is configured per site via `src/config/sites/*` and mounted from the root layout. Like Google Analytics, it only loads in the production environment (`config.features.analytics`), so dev/staging traffic is never sent to Meta. Each site's `metaPixel.pixelId` falls back to a hardcoded default and can be overridden with a single generic env var (no site suffix needed, since `NEXT_PUBLIC_SITE` already determines which site config is active per deployment):

- `NEXT_PUBLIC_SITE=bttb` enables Meta Pixel support for the BTTB site, defaulting to pixel ID `1917950226276747`.
- `NEXT_PUBLIC_META_PIXEL_ID=<id>` overrides the pixel ID for whichever site is active.
- `NEXT_PUBLIC_SITE=rallysite` does not load a Meta Pixel by default.
- `NEXT_PUBLIC_SITE=local` does not load a Meta Pixel.

Both integrations require `NEXT_PUBLIC_ENV=production` to actually load.

### Environment Variables

Add the following environment variable to your `.env.local` (staging/production):

```bash
NEXT_PUBLIC_GA_MEASUREMENT_ID=G-JBHV90YTBK
NEXT_PUBLIC_META_PIXEL_ID=1917950226276747
```

### Environment Configuration

Analytics is automatically disabled in development and staging and enabled in production based on the `features.analytics` setting in `src/config/environment.ts`.

## Usage

### Basic Event Tracking

```typescript
import { trackEvent, AnalyticsEvents } from '@/lib/utils'

// Track a custom event
trackEvent('custom_event_name', {
  parameter1: 'value1',
  parameter2: 'value2'
})

// Use predefined events
trackEvent(AnalyticsEvents.BUTTON_CLICK, {
  button_name: 'submit_form',
  location: 'contact_page'
})
```

### Specialized Tracking Functions

```typescript
import {
  trackButtonClick,
  trackLinkClick,
  trackWorkoutProgress,
  trackVideoInteraction,
  trackError
} from '@/lib/utils'

// Track button clicks
trackButtonClick('start_workout', 'workout_page')

// Track link clicks
trackLinkClick('Learn More', '/about')

// Track workout progress
trackWorkoutProgress('workout-123', 'start')
trackWorkoutProgress('workout-123', 'step_complete', 'step-456')
trackWorkoutProgress('workout-123', 'complete')

// Track video interactions
trackVideoInteraction('youtube-video-id', 'start')
trackVideoInteraction('youtube-video-id', 'quarter', 25)
trackVideoInteraction('youtube-video-id', 'complete', 100)

// Track errors
trackError('api_error', 'Failed to load workout data', {
  workout_id: '123',
  user_id: '456'
})
```

## Implementation Details

### GoogleAnalytics Component

The `GoogleAnalytics` component (`src/components/analytics/GoogleAnalytics.tsx`) handles:

- Loading the Google Analytics script
- Initializing gtag
- Automatic page view tracking on route changes
- Conditional loading based on environment settings

### Analytics Utils

The `analytics-utils.ts` file provides:

- Type-safe event tracking functions
- Predefined event constants
- Debug logging in development
- Environment-aware tracking (disabled in development)

## Events Tracked Automatically

### Page Views
- Automatically tracked on route changes
- Includes query parameters

### Workout Events (in workout-component.tsx)
- `workout_start` - When a workout session begins
- `workout_step_complete` - When a workout step is completed
- `workout_complete` - When the entire workout is finished
- `video_start` - When a video starts playing
- `video_quarter` - At 25%, 50%, 75% video progress
- `video_complete` - When a video finishes

## Debug Mode

In development and staging environments, analytics events are logged to the console with the prefix `[Analytics]` or `[Analytics Debug]`.

## Privacy & Compliance

- Analytics is completely disabled in development environment
- No tracking occurs without explicit environment configuration
- User consent is not currently implemented (consider adding if required)

## Testing

To test analytics in development:

1. Temporarily set `analytics: true` in `src/config/environment.ts` for development
2. Check browser console for `[Analytics]` logs
3. Use browser developer tools to verify gtag calls
4. Test in staging environment with real GA dashboard

## Google Analytics Dashboard

View analytics data at: https://analytics.google.com/

- Property: bttb.ai
- Stream ID: 13023937510
- Measurement ID: G-JBHV90YTBK
