import { FolderPathItem } from '../types'

interface FolderPathProps {
  path: FolderPathItem[]
  onPathClick: (path: FolderPathItem) => void
}

export default function FolderPath({ path, onPathClick }: FolderPathProps) {
  if (path.length === 1 || path.length === 0) {
    return null
  }

  return (
    <div className="mb-2 text-xs text-gray-500 dark:text-gray-400">
      {path.map((p, i) => (
        <span key={`${p.id ?? 'root'}-${i}`}>
          <button
            onClick={() => {
              onPathClick(p)
            }}
            className="hover:underline"
          >
            {p.name || 'TOP-LEVEL'}
          </button>
          {i < path.length - 1 && <span className="mx-1">/</span>}
        </span>
      ))}
    </div>
  )
}
