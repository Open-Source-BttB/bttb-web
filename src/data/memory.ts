/**
 * Memory data types and dummy data generators for testing
 */

export type Memory = {
  Text: string
}

export type AgentMemory = {
  memory: Memory[]
}

export type UserMemory = {
  memory: Memory[]
}

/**
 * Creates a dummy Memory object for mocking/testing purposes.
 * @param text - The text content of the memory (optional, defaults to generic content)
 * @returns {Memory} A mock Memory object.
 */
export function createDummyMemory(text?: string): Memory {
  return {
    Text: text || `This is a dummy memory entry created at ${new Date().toISOString()}`,
  }
}

/**
 * Creates dummy AgentMemory for mocking/testing purposes.
 * @param count - Number of memory entries to generate (default: 3)
 * @param agentId - Optional agent ID to include in memory text
 * @returns {AgentMemory} Mock AgentMemory object with memory array.
 */
export function createDummyAgentMemory(count: number = 3, agentId?: string): AgentMemory {
  const memories: Memory[] = []

  for (let i = 0; i < count; i++) {
    memories.push(
      createDummyMemory(
        `Agent ${agentId || 'default'} memory entry ${i + 1}: Important information about user preferences and conversation history.`
      )
    )
  }

  return {
    memory: memories,
  }
}

/**
 * Creates dummy UserMemory for mocking/testing purposes.
 * @param count - Number of memory entries to generate (default: 2)
 * @returns {UserMemory} Mock UserMemory object with memory array.
 */
export function createDummyUserMemory(count: number = 2): UserMemory {
  const memories: Memory[] = []

  for (let i = 0; i < count; i++) {
    memories.push(
      createDummyMemory(
        `User memory entry ${i + 1}: Personal preferences and interaction history stored for better assistance.`
      )
    )
  }

  return {
    memory: memories,
  }
}

/**
 * Creates a dummy memory entry for agent memory operations.
 * @param agentMemoryId - The agent memory ID (optional)
 * @param content - The content/prompt text (optional)
 * @returns {AgentMemory} Mock AgentMemory object for updates.
 */
export function createDummyAgentMemoryForUpdate(agentMemoryId?: string, content?: string): AgentMemory {
  return createDummyAgentMemory(1, agentMemoryId)
}

/**
 * Creates a dummy memory entry for user memory operations.
 * @param userMemoryId - The user memory ID (optional)
 * @param count - Number of memory entries (default: 1)
 * @returns {UserMemory} Mock UserMemory object for updates.
 */
export function createDummyUserMemoryForUpdate(userMemoryId?: string, count: number = 1): UserMemory {
  return createDummyUserMemory(count)
}
