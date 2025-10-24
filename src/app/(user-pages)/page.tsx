import CallToAction from '@/components/auth/CallToAction'
import { features, heroContent, type Feature } from '@/data'
import { Card } from '@/ui'
import { Heading, Text } from '@/ui-kit'

export default function Home() {
  return (
    <div className="mx-auto max-w-4xl space-y-8 px-4">
      {/* Hero Section */}
      <section className="py-8 text-center">
        <Heading level={1} className="mb-4 text-3xl font-bold text-gray-900">
          {heroContent.title}
        </Heading>
        <Text className="mx-auto mb-6 max-w-2xl text-lg text-gray-600">{heroContent.description}</Text>
      </section>

      <CallToAction />

      {/* Features Section */}
      <section className="space-y-16 py-8">
        {features.map((feature: Feature) => (
          <div key={feature.id} className="flex flex-col items-center gap-8 text-center">
            <Card className={`${feature.theme.background} p-8`}>
              <div className={`h-32 w-32 ${feature.theme.iconBg} flex items-center justify-center rounded-full`}>
                <svg
                  className={`h-16 w-16 ${feature.icon.color}`}
                  fill="none"
                  stroke="currentColor"
                  viewBox="0 0 24 24"
                >
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d={feature.icon.svgPath} />
                </svg>
              </div>
            </Card>
            <div className="max-w-2xl">
              <Heading level={3} className="mb-4 text-2xl font-bold text-gray-900">
                {feature.title}
              </Heading>
              <Text className="leading-relaxed text-gray-600">{feature.description}</Text>
            </div>
          </div>
        ))}
      </section>
    </div>
  )
}
