import { create } from 'zustand'

interface IntroPreviewState {
	/** Set from Assistant on /c/[id]; null when chat is not mounted. */
	sendFromIntroPreview: ((text: string) => void) | null
	setSendFromIntroPreview: (fn: ((text: string) => void) | null) => void
}

const useIntroPreviewStore = create<IntroPreviewState>((set) => ({
	sendFromIntroPreview: null,
	setSendFromIntroPreview: (fn) => set({ sendFromIntroPreview: fn }),
}))

export default useIntroPreviewStore
