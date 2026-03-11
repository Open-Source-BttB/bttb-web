import { Card } from '@/components/ui'
import type { SiteConfig } from '@/config/sites/types'
import { Badge, Heading, Subheading, Text } from '@/ui-kit'

type JsonPrimitive = string | number | boolean | null | undefined
interface JsonObject {
	[key: string]: JsonValue
}
type JsonValue = JsonPrimitive | JsonValue[] | JsonObject

function isPlainObject(value: unknown): value is JsonObject {
	return (
		typeof value === 'object' &&
		value !== null &&
		!Array.isArray(value)
	)
}

function formatLabel(key: string): string {
	const withSpaces = key.replace(/([A-Z])/g, ' $1').replace(/[-_]/g, ' ')
	return withSpaces.charAt(0).toUpperCase() + withSpaces.slice(1).trim()
}

function formatPrimitive(value: JsonPrimitive): string {
	if (value === null || value === undefined) return '—'
	if (typeof value === 'boolean') return value ? 'true' : 'false'
	return String(value)
}

function getValueMeta(value: JsonValue): string {
	if (Array.isArray(value)) {
		return `${value.length} ${value.length === 1 ? 'item' : 'items'}`
	}
	if (isPlainObject(value)) {
		const keyCount = Object.keys(value).length
		return `${keyCount} ${keyCount === 1 ? 'key' : 'keys'}`
	}
	return typeof value
}

/** Prefer id, then name, then type for array item label; otherwise show index */
function getItemLabel(item: JsonValue, index: number): string {
	if (!isPlainObject(item)) return `[${index}]`
	const asString = (v: unknown) =>
		v !== undefined && v !== null && (typeof v === 'string' || typeof v === 'number') ? String(v) : null
	const id = asString(item['id'])
	const name = asString(item['name'])
	const type = asString(item['type'])
	if (id) return id
	if (name) return name
	if (type) return type
	return `[${index}]`
}

interface PrimitiveBadgeProps {
	value: JsonPrimitive
}

function PrimitiveBadge({ value }: PrimitiveBadgeProps) {
	if (typeof value === 'boolean') {
		return (
			<Badge color={value ? 'green' : 'zinc'}>
				{formatPrimitive(value)}
			</Badge>
		)
	}
	if (typeof value === 'number') {
		return <Badge color="indigo">{value}</Badge>
	}
	if (value === null || value === undefined) {
		return <Badge color="zinc">null</Badge>
	}
	return (
		<span className="inline-block max-w-full break-all whitespace-pre-wrap rounded-md border border-gray-200 bg-white px-2 py-1 font-mono text-xs text-slate-700 dark:border-slate-700 dark:bg-slate-900 dark:text-slate-300">
			{String(value)}
		</span>
	)
}

interface CompactArrayProps {
	value: JsonValue[]
	depth: number
}

function CompactArray({ value, depth }: CompactArrayProps) {
	if (value.length === 0) {
		return (
			<span className="text-sm text-slate-500 dark:text-slate-400">
				[]
			</span>
		)
	}

	const primitivesOnly = value.every(
		(item) => !Array.isArray(item) && !isPlainObject(item),
	)

	if (primitivesOnly) {
		return (
			<div className="flex flex-wrap gap-1.5">
				{value.map((item, index) => (
					<PrimitiveBadge
						key={`${formatPrimitive(item as JsonPrimitive)}-${index}`}
						value={item as JsonPrimitive}
					/>
				))}
			</div>
		)
	}

	return (
		<div className="space-y-2">
			{value.map((item, index) => (
				<details
					key={index}
					className="rounded-lg border border-gray-200 bg-slate-50/70 dark:border-slate-700 dark:bg-slate-900/40"
				>
					<summary className="flex cursor-pointer items-center justify-between gap-3 px-3 py-2 text-sm text-slate-700 dark:text-slate-300">
						<span className="font-medium">{getItemLabel(item, index)}</span>
						<Badge color="zinc">{getValueMeta(item)}</Badge>
					</summary>
					<div className="border-t border-gray-200 px-3 py-3 dark:border-slate-700">
						<ConfigNode
							value={item}
							depth={depth + 1}
							path={`item-${index}`}
						/>
					</div>
				</details>
			))}
		</div>
	)
}

interface CompactObjectProps {
	value: JsonObject
	depth: number
	path: string
}

function CompactObject({ value, depth, path }: CompactObjectProps) {
	const entries = Object.entries(value)

	if (entries.length === 0) {
		return (
			<span className="text-sm text-slate-500 dark:text-slate-400">
				{'{}'}
			</span>
		)
	}

	return (
		<div className="rounded-lg border border-gray-200 dark:border-slate-700">
			{entries.map(([key, item], index) => {
				const isNested = Array.isArray(item) || isPlainObject(item)
				return (
					<div
						key={`${path}-${key}`}
						className={`grid gap-2 px-3 py-2.5 sm:grid-cols-[minmax(180px,240px)_1fr] ${index > 0 ? 'border-t border-gray-200 dark:border-slate-700' : ''}`}
					>
						<div className="min-w-0 flex items-center gap-2">
							<span className="font-mono text-xs text-slate-500 dark:text-slate-400">
								{key}
							</span>
							{isNested ? (
								<Badge color="zinc">{getValueMeta(item)}</Badge>
							) : null}
						</div>
						<div className="min-w-0">
							{isNested ? (
								<details className="group min-w-0 rounded-md bg-white dark:bg-slate-900">
									<summary className="cursor-pointer text-sm text-indigo-600 hover:text-indigo-700 dark:text-indigo-400 dark:hover:text-indigo-300">
										View nested value
									</summary>
									<div className="mt-2 min-w-0">
										<ConfigNode
											value={item}
											depth={depth + 1}
											path={`${path}-${key}`}
										/>
									</div>
								</details>
							) : (
								<PrimitiveBadge value={item as JsonPrimitive} />
							)}
						</div>
					</div>
				)
			})}
		</div>
	)
}

interface ConfigNodeProps {
	value: JsonValue
	depth: number
	path: string
}

function ConfigNode({ value, depth, path }: ConfigNodeProps) {
	if (Array.isArray(value)) {
		return <CompactArray value={value} depth={depth} />
	}
	if (isPlainObject(value)) {
		return <CompactObject value={value} depth={depth} path={path} />
	}
	return <PrimitiveBadge value={value} />
}

interface SiteConfigViewProps {
	site: SiteConfig
	siteId: string
}

export function SiteConfigView({ site, siteId }: SiteConfigViewProps) {
	const sections = Object.entries(site) as [string, JsonValue][]

	return (
		<div className="mx-auto max-w-6xl space-y-6 p-2 md:p-4 lg:p-6">
			<Card className="border-gray-200 bg-slate-50 p-5 dark:border-slate-700 dark:bg-slate-800">
				<div className="flex flex-wrap items-start justify-between gap-3">
					<div>
						<Heading
							level={1}
							className="text-3xl font-bold text-slate-900 dark:text-slate-100"
						>
							Site Configuration
						</Heading>
						<Text className="mt-2 text-slate-500 dark:text-slate-400">
							Read-only, auto-generated view from `config/sites`
						</Text>
					</div>
					<div className="flex flex-wrap gap-2">
						<Badge color="indigo">site: {siteId}</Badge>
						<Badge color="zinc">
							{sections.length} top-level keys
						</Badge>
					</div>
				</div>
			</Card>

			<div className="space-y-4">
				{sections.map(([key, value]) => (
					<Card
						key={key}
						className="w-full border-gray-200 bg-slate-50 p-4 dark:border-slate-700 dark:bg-slate-800"
					>
						<div className="mb-3 flex items-center justify-between gap-2">
							<Subheading
								level={2}
								className="text-slate-900 dark:text-slate-100"
							>
								{formatLabel(key)}
							</Subheading>
							<Badge color="zinc">{getValueMeta(value)}</Badge>
						</div>
						<ConfigNode value={value} depth={0} path={key} />
					</Card>
				))}
			</div>
		</div>
	)
}
