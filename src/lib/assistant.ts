import { Annotation } from '@/components/chat/annotations'
import useConversationStore from '@/stores/useConversationStore'
import { SSEData } from './api/api'
import { ChatAPI } from './api/chat.api'

export interface ContentItem {
  type: 'input_text' | 'output_text' | 'refusal' | 'output_audio'
  annotations?: Annotation[]
  text?: string
}

// Message items for storing conversation history matching API shape
export interface MessageItem {
  id?: number
  type: 'message'
  role: 'user' | 'assistant' | 'system'
  content: ContentItem[]
  // time to first byte in ms for assistant responses
  ttfbMs?: number
  error?: string
  // id given by model for the message
  item_id?: string
  // timestamp when message was created
  created_at?: string
}

export interface ReasoningItem {
  type: 'reasoning'
  content: { type: 'summary_text' | 'reasoning_text'; text: string }[]
}

// Custom items to display in chat
export interface ToolCallItem {
  type: 'tool_call'
  tool_type: 'file_search_call' | 'web_search_call' | 'function_call' | 'mcp_call' | 'code_interpreter_call'
  status: 'in_progress' | 'completed' | 'failed' | 'searching'
  id: string
  name?: string | null
  call_id?: string
  arguments?: string
  parsedArguments?: any
  output?: string | null
  code?: string
  files?: {
    file_id: string
    mime_type: string
    container_id?: string
    filename?: string
  }[]
}

export interface ChatInput {
  text?: string
  message_id?: number
}

export type Item = MessageItem | ToolCallItem | ReasoningItem

export const processMessages = async () => {
  const {
    chatMessages,
    chatInput,
    setChatMessages,
    setAssistantLoading,
    setAssistantStreaming,
    setReasoningStreaming,
    conversationId,
    spokenPlayerRef,
    speakBackEnabled,
  } = useConversationStore.getState()

  const player = spokenPlayerRef?.current

  setReasoningStreaming(false)

  let assistantMessageContent = ''
  let assistantReasoningSummaryContent = ''

  // record when the request is sent (before streaming begins)
  const requestStart = typeof performance !== 'undefined' && performance.now ? performance.now() : Date.now()
  let firstByteCaptured = false

  let computedTtfb: number | undefined
  const captureTimeToFirstByte = () => {
    if (!firstByteCaptured) {
      firstByteCaptured = true
      const now = typeof performance !== 'undefined' && performance.now ? performance.now() : Date.now()
      computedTtfb = Math.round(now - requestStart)
    }
  }

  const isLastItemAssistantMessage = (item: Item) => {
    // return !(!item || item.type !== 'message' || item.role !== 'assistant' || (item.id && item.id !== item_id))
    return !(!item || item.type !== 'message' || item.role !== 'assistant')
  }
  const isLastItemAssistantReasoning = (item: Item) => {
    return !(!item || item.type !== 'reasoning')
  }

  const onMessage = (turndata: SSEData): void => {
    console.log('::::::::::::::: turndata: ', turndata)
    const { event, data } = turndata
    switch (event) {
      case 'response.completed':
        console.log('::::::::::::::: response.completed: ', data)
        setAssistantStreaming(false)
        if (assistantMessageContent.length > 0) {
          setReasoningStreaming(false)
        }
        if (speakBackEnabled && player) {
          player.flush()
        }
        break

      case 'response.output_text.delta':
        {
          setReasoningStreaming(false)
          let partial = ''
          if (typeof data.delta === 'string') {
            partial = data.delta
          }
          assistantMessageContent += partial
          captureTimeToFirstByte()
          setAssistantStreaming(true)
          if (speakBackEnabled && player) {
            player.addDelta(partial)
          }
        }

        {
          const lastItem = chatMessages[chatMessages.length - 1]
          if (isLastItemAssistantMessage(lastItem)) {
            const contentItem = (lastItem as MessageItem).content[0]
            if (contentItem && contentItem.type === 'output_text') {
              contentItem.text = assistantMessageContent
            }
            if (computedTtfb !== undefined && (lastItem as MessageItem).ttfbMs === undefined) {
              ;(lastItem as MessageItem).ttfbMs = computedTtfb
            }
          } else {
            chatMessages.push({
              type: 'message',
              role: 'assistant',
              content: [{ type: 'output_text', text: assistantMessageContent }],
              ...(computedTtfb !== undefined ? { ttfbMs: computedTtfb } : {}),
            } as MessageItem)
          }
        }
        setChatMessages([...chatMessages])
        setAssistantLoading(false)
        break

      case 'response.reasoning_summary_part.added':
        {
          if (assistantReasoningSummaryContent.length > 0) {
            // Add a markdown separator for visual clarity between reasoning parts
            assistantReasoningSummaryContent += '\n\n---\n\n'
          }
        }
        break
      case 'response.reasoning_summary_text.delta':
        {
          setReasoningStreaming(true)
          let partial = ''
          if (typeof data.delta === 'string') {
            partial = data.delta
          }
          assistantReasoningSummaryContent += partial
          // captureTimeToFirstByte()
        }
        {
          const lastItem = chatMessages[chatMessages.length - 1]
          if (isLastItemAssistantReasoning(lastItem)) {
            const contentItem = (lastItem as ReasoningItem).content[0]
            if (contentItem && contentItem.type === 'summary_text') {
              contentItem.text = assistantReasoningSummaryContent
            }
            // if (computedTtfb !== undefined && (lastItem as ReasoningItem).ttfbMs === undefined) {
            //   ;(lastItem as ReasoningItem).ttfbMs = computedTtfb
            // }
          } else {
            chatMessages.push({
              type: 'reasoning',
              content: [{ type: 'summary_text', text: assistantReasoningSummaryContent }],
              ...(computedTtfb !== undefined ? { ttfbMs: computedTtfb } : {}),
            } as ReasoningItem)
          }

          setChatMessages([...chatMessages])
          setAssistantLoading(false)
        }
        break

      case 'response.reasoning_summary_text.done':
        console.log('::::::::::::::: response.reasoning_summary_text.done: ', data)
        break

      case 'error':
        console.log('::::::::::::::: error: ', data)
        const lastItem = chatMessages[chatMessages.length - 1]
        {
          const messageText =
            (data && (data.error || data.message)) || (typeof data === 'string' ? data : JSON.stringify(data))

          if (isLastItemAssistantMessage(lastItem)) {
            ;(lastItem as MessageItem).error = messageText
          } else {
            chatMessages.push({
              type: 'message',
              role: 'assistant',
              content: [{ type: 'output_text', text: '' }],
              error: messageText,
            } as MessageItem)
          }
        }
        setChatMessages([...chatMessages])
        setAssistantLoading(false)
        setAssistantStreaming(false)
        setReasoningStreaming(false)
        if (player) player.reset()
        break
    }

    // console.log('::::::::::::::: event: ', event, 'data: ', data)
    // let item_id = ''
    // switch (event) {
    //   case 'delta':
    //     const { content } = data

    //     let partial = ''
    //     if (typeof content === 'string') {
    //       partial = content
    //     }
    //     assistantMessageContent += partial

    //     // capture time-to-first-byte on first delta only
    //     let computedTtfb: number | undefined
    //     if (!firstByteCaptured) {
    //       const now = typeof performance !== 'undefined' && performance.now ? performance.now() : Date.now()
    //       computedTtfb = Math.round(now - requestStart)
    //       firstByteCaptured = true
    //     }

    //     // If the last message isn't an assistant message, create a new one
    //     const lastItem = chatMessages[chatMessages.length - 1]
    //     if (
    //       !lastItem ||
    //       lastItem.type !== 'message' ||
    //       lastItem.role !== 'assistant' ||
    //       (lastItem.id && lastItem.id !== item_id)
    //     ) {
    //       chatMessages.push({
    //         type: 'message',
    //         role: 'assistant',
    //         id: item_id,
    //         content: [
    //           {
    //             type: 'output_text',
    //             text: assistantMessageContent,
    //           },
    //         ],
    //         ...(computedTtfb !== undefined ? { ttfbMs: computedTtfb } : {}),
    //       } as MessageItem)
    //     } else {
    //       const contentItem = lastItem.content[0]
    //       if (contentItem && contentItem.type === 'output_text') {
    //         contentItem.text = assistantMessageContent
    //         // if (annotation) {
    //         //   contentItem.annotations = [...(contentItem.annotations ?? []), normalizeAnnotation(annotation)]
    //         // }
    //       }
    //       if (computedTtfb !== undefined && (lastItem as MessageItem).ttfbMs === undefined) {
    //         ;(lastItem as MessageItem).ttfbMs = computedTtfb
    //       }
    //     }

    //     setChatMessages([...chatMessages])
    //     setAssistantLoading(false)
    //     break
    // }

    // switch (event) {
    //   case 'response.output_text.delta':
    //   case 'response.output_text.annotation.added': {
    //     const { delta, item_id, annotation } = data

    //     console.log('::::::::::::::: delta: ', delta, 'item_id: ', item_id, 'annotation: ', annotation)

    //     let partial = ''
    //     if (typeof delta === 'string') {
    //       partial = delta
    //     }
    //     assistantMessageContent += partial

    //     // If the last message isn't an assistant message, create a new one
    //     const lastItem = chatMessages[chatMessages.length - 1]
    //     if (
    //       !lastItem ||
    //       lastItem.type !== 'message' ||
    //       lastItem.role !== 'assistant' ||
    //       (lastItem.id && lastItem.id !== item_id)
    //     ) {
    //       chatMessages.push({
    //         type: 'message',
    //         role: 'assistant',
    //         id: item_id,
    //         content: [
    //           {
    //             type: 'output_text',
    //             text: assistantMessageContent,
    //           },
    //         ],
    //       } as MessageItem)
    //     } else {
    //       const contentItem = lastItem.content[0]
    //       if (contentItem && contentItem.type === 'output_text') {
    //         contentItem.text = assistantMessageContent
    //         if (annotation) {
    //           contentItem.annotations = [...(contentItem.annotations ?? []), normalizeAnnotation(annotation)]
    //         }
    //       }
    //     }

    //     setChatMessages([...chatMessages])
    //     setAssistantLoading(false)
    //     break
    //   }

    //   case 'response.output_item.added': {
    //     const { item } = data || {}
    //     // New item coming in
    //     if (!item || !item.type) {
    //       break
    //     }
    //     setAssistantLoading(false)
    //     // Handle differently depending on the item type
    //     switch (item.type) {
    //       case 'message': {
    //         const text = item.content?.text || ''
    //         const annotations = item.content?.annotations?.map(normalizeAnnotation) || []
    //         chatMessages.push({
    //           type: 'message',
    //           role: 'assistant',
    //           content: [
    //             {
    //               type: 'output_text',
    //               text,
    //               ...(annotations.length > 0 ? { annotations } : {}),
    //             },
    //           ],
    //         })
    //         conversationItems.push({
    //           role: 'assistant',
    //           content: [
    //             {
    //               type: 'output_text',
    //               text,
    //               ...(annotations.length > 0 ? { annotations } : {}),
    //             },
    //           ],
    //         })
    //         setChatMessages([...chatMessages])
    //         setConversationItems([...conversationItems])
    //         break
    //       }
    //       case 'function_call': {
    //         functionArguments += item.arguments || ''
    //         chatMessages.push({
    //           type: 'tool_call',
    //           tool_type: 'function_call',
    //           status: 'in_progress',
    //           id: item.id,
    //           name: item.name, // function name,e.g. "get_weather"
    //           arguments: item.arguments || '',
    //           parsedArguments: {},
    //           output: null,
    //         })
    //         setChatMessages([...chatMessages])
    //         break
    //       }
    //       case 'web_search_call': {
    //         chatMessages.push({
    //           type: 'tool_call',
    //           tool_type: 'web_search_call',
    //           status: item.status || 'in_progress',
    //           id: item.id,
    //         })
    //         setChatMessages([...chatMessages])
    //         break
    //       }
    //       case 'file_search_call': {
    //         chatMessages.push({
    //           type: 'tool_call',
    //           tool_type: 'file_search_call',
    //           status: item.status || 'in_progress',
    //           id: item.id,
    //         })
    //         setChatMessages([...chatMessages])
    //         break
    //       }
    //       case 'mcp_call': {
    //         mcpArguments = item.arguments || ''
    //         chatMessages.push({
    //           type: 'tool_call',
    //           tool_type: 'mcp_call',
    //           status: 'in_progress',
    //           id: item.id,
    //           name: item.name,
    //           arguments: item.arguments || '',
    //           parsedArguments: item.arguments ? parse(item.arguments) : {},
    //           output: null,
    //         })
    //         setChatMessages([...chatMessages])
    //         break
    //       }
    //       case 'code_interpreter_call': {
    //         chatMessages.push({
    //           type: 'tool_call',
    //           tool_type: 'code_interpreter_call',
    //           status: item.status || 'in_progress',
    //           id: item.id,
    //           code: '',
    //           files: [],
    //         })
    //         setChatMessages([...chatMessages])
    //         break
    //       }
    //     }
    //     break
    //   }

    //   case 'response.output_item.done': {
    //     // After output item is done, adding tool call ID
    //     const { item } = data || {}
    //     const toolCallMessage = chatMessages.find((m) => m.id === item.id)
    //     if (toolCallMessage && toolCallMessage.type === 'tool_call') {
    //       toolCallMessage.call_id = item.call_id
    //       setChatMessages([...chatMessages])
    //     }
    //     conversationItems.push(item)
    //     setConversationItems([...conversationItems])
    //     if (toolCallMessage && toolCallMessage.type === 'tool_call' && toolCallMessage.tool_type === 'function_call') {
    //       // Handle tool call (execute function)
    //       const toolResult = await handleTool(
    //         toolCallMessage.name as keyof typeof functionsMap,
    //         toolCallMessage.parsedArguments
    //       )

    //       // Record tool output
    //       toolCallMessage.output = JSON.stringify(toolResult)
    //       setChatMessages([...chatMessages])
    //       conversationItems.push({
    //         type: 'function_call_output',
    //         call_id: toolCallMessage.call_id,
    //         status: 'completed',
    //         output: JSON.stringify(toolResult),
    //       })
    //       setConversationItems([...conversationItems])

    //       // Create another turn after tool output has been added
    //       await processMessages()
    //     }
    //     if (toolCallMessage && toolCallMessage.type === 'tool_call' && toolCallMessage.tool_type === 'mcp_call') {
    //       toolCallMessage.output = item.output
    //       toolCallMessage.status = 'completed'
    //       setChatMessages([...chatMessages])
    //     }
    //     break
    //   }

    //   case 'response.function_call_arguments.delta': {
    //     // Streaming arguments delta to show in the chat
    //     functionArguments += data.delta || ''
    //     let parsedFunctionArguments = {}

    //     const toolCallMessage = chatMessages.find((m) => m.id === data.item_id)
    //     if (toolCallMessage && toolCallMessage.type === 'tool_call') {
    //       toolCallMessage.arguments = functionArguments
    //       try {
    //         if (functionArguments.length > 0) {
    //           parsedFunctionArguments = parse(functionArguments)
    //         }
    //         toolCallMessage.parsedArguments = parsedFunctionArguments
    //       } catch {
    //         // partial JSON can fail parse; ignore
    //       }
    //       setChatMessages([...chatMessages])
    //     }
    //     break
    //   }

    //   case 'response.function_call_arguments.done': {
    //     // This has the full final arguments string
    //     const { item_id, arguments: finalArgs } = data

    //     functionArguments = finalArgs

    //     // Mark the tool_call as "completed" and parse the final JSON
    //     const toolCallMessage = chatMessages.find((m) => m.id === item_id)
    //     if (toolCallMessage && toolCallMessage.type === 'tool_call') {
    //       toolCallMessage.arguments = finalArgs
    //       toolCallMessage.parsedArguments = parse(finalArgs)
    //       toolCallMessage.status = 'completed'
    //       setChatMessages([...chatMessages])
    //     }
    //     break
    //   }
    //   // Streaming MCP tool call arguments
    //   case 'response.mcp_call_arguments.delta': {
    //     // Append delta to MCP arguments
    //     mcpArguments += data.delta || ''
    //     let parsedMcpArguments: any = {}
    //     const toolCallMessage = chatMessages.find((m) => m.id === data.item_id)
    //     if (toolCallMessage && toolCallMessage.type === 'tool_call') {
    //       toolCallMessage.arguments = mcpArguments
    //       try {
    //         if (mcpArguments.length > 0) {
    //           parsedMcpArguments = parse(mcpArguments)
    //         }
    //         toolCallMessage.parsedArguments = parsedMcpArguments
    //       } catch {
    //         // partial JSON can fail parse; ignore
    //       }
    //       setChatMessages([...chatMessages])
    //     }
    //     break
    //   }
    //   case 'response.mcp_call_arguments.done': {
    //     // Final MCP arguments string received
    //     const { item_id, arguments: finalArgs } = data
    //     mcpArguments = finalArgs
    //     const toolCallMessage = chatMessages.find((m) => m.id === item_id)
    //     if (toolCallMessage && toolCallMessage.type === 'tool_call') {
    //       toolCallMessage.arguments = finalArgs
    //       toolCallMessage.parsedArguments = parse(finalArgs)
    //       toolCallMessage.status = 'completed'
    //       setChatMessages([...chatMessages])
    //     }
    //     break
    //   }

    //   case 'response.web_search_call.completed': {
    //     const { item_id, output } = data
    //     const toolCallMessage = chatMessages.find((m) => m.id === item_id)
    //     if (toolCallMessage && toolCallMessage.type === 'tool_call') {
    //       toolCallMessage.output = output
    //       toolCallMessage.status = 'completed'
    //       setChatMessages([...chatMessages])
    //     }
    //     break
    //   }

    //   case 'response.file_search_call.completed': {
    //     const { item_id, output } = data
    //     const toolCallMessage = chatMessages.find((m) => m.id === item_id)
    //     if (toolCallMessage && toolCallMessage.type === 'tool_call') {
    //       toolCallMessage.output = output
    //       toolCallMessage.status = 'completed'
    //       setChatMessages([...chatMessages])
    //     }
    //     break
    //   }

    //   case 'response.code_interpreter_call_code.delta': {
    //     const { delta, item_id } = data
    //     const toolCallMessage = [...chatMessages]
    //       .reverse()
    //       .find(
    //         (m) =>
    //           m.type === 'tool_call' &&
    //           m.tool_type === 'code_interpreter_call' &&
    //           m.status !== 'completed' &&
    //           m.id === item_id
    //       ) as ToolCallItem | undefined
    //     // Accumulate deltas to show the code streaming
    //     if (toolCallMessage) {
    //       toolCallMessage.code = (toolCallMessage.code || '') + delta
    //       setChatMessages([...chatMessages])
    //     }
    //     break
    //   }

    //   case 'response.code_interpreter_call_code.done': {
    //     const { code, item_id } = data
    //     const toolCallMessage = [...chatMessages]
    //       .reverse()
    //       .find(
    //         (m) =>
    //           m.type === 'tool_call' &&
    //           m.tool_type === 'code_interpreter_call' &&
    //           m.status !== 'completed' &&
    //           m.id === item_id
    //       ) as ToolCallItem | undefined

    //     // Mark the call as completed and set the code
    //     if (toolCallMessage) {
    //       toolCallMessage.code = code
    //       toolCallMessage.status = 'completed'
    //       setChatMessages([...chatMessages])
    //     }
    //     break
    //   }

    //   case 'response.code_interpreter_call.completed': {
    //     const { item_id } = data
    //     const toolCallMessage = chatMessages.find((m) => m.type === 'tool_call' && m.id === item_id) as
    //       | ToolCallItem
    //       | undefined
    //     if (toolCallMessage) {
    //       toolCallMessage.status = 'completed'
    //       setChatMessages([...chatMessages])
    //     }
    //     break
    //   }

    //   case 'response.completed': {
    //     console.log('response completed', data)
    //     const { response } = data

    //     // Handle MCP tools list (append all lists, not just the first)
    //     const mcpListToolsMessages = response.output.filter(
    //       (m: Item) => m.type === 'mcp_list_tools'
    //     ) as McpListToolsItem[]

    //     if (mcpListToolsMessages && mcpListToolsMessages.length > 0) {
    //       for (const msg of mcpListToolsMessages) {
    //         chatMessages.push({
    //           type: 'mcp_list_tools',
    //           id: msg.id,
    //           server_label: msg.server_label,
    //           tools: msg.tools || [],
    //         })
    //       }
    //       setChatMessages([...chatMessages])
    //     }

    //     // Handle MCP approval request
    //     const mcpApprovalRequestMessage = response.output.find((m: Item) => m.type === 'mcp_approval_request')

    //     if (mcpApprovalRequestMessage) {
    //       chatMessages.push({
    //         type: 'mcp_approval_request',
    //         id: mcpApprovalRequestMessage.id,
    //         server_label: mcpApprovalRequestMessage.server_label,
    //         name: mcpApprovalRequestMessage.name,
    //         arguments: mcpApprovalRequestMessage.arguments,
    //       })
    //       setChatMessages([...chatMessages])
    //     }

    //     break
    //   }

    //   // Handle other events as needed
    // }
  }

  await ChatAPI.turnResponse(conversationId, chatInput, onMessage)
}

