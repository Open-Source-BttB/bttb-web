// Example usage of analytics in React components
'use client'

import { AnalyticsEvents, trackButtonClick, trackEvent } from '@/lib/utils'
import { Button } from '@/ui-kit'

export function ExampleComponent() {
  const handleButtonClick = () => {
    // Track button click with specific details
    trackButtonClick('example_button', 'example_component')

    // Or track custom event
    trackEvent('feature_used', {
      feature_name: 'example_feature',
      user_action: 'button_clicked',
    })

    // Your actual button logic here
    console.log('Button clicked!')
  }

  const handleFormSubmit = (formData: any) => {
    // Track form submission
    trackEvent(AnalyticsEvents.FORM_SUBMIT, {
      form_name: 'contact_form',
      form_fields: Object.keys(formData),
    })

    // Your form submission logic here
  }

  return (
    <div>
      <Button onClick={handleButtonClick}>Click me to track analytics!</Button>

      {/* Example of tracking user interactions */}
      <button
        onClick={() =>
          trackEvent('custom_interaction', {
            interaction_type: 'hover',
            element_id: 'example_element',
          })
        }
        onMouseEnter={() =>
          trackEvent('element_hover', {
            element_type: 'button',
            element_id: 'example_button',
          })
        }
      >
        Hover me!
      </button>
    </div>
  )
}
