import type { TreeNode } from 'diatonicvue/treenode'
import { reactive } from 'vue'

// Internal payload types: the events startDrag/stopDrag receive and relay to
// the registered handlers. startDrag's readers (Tree.vue's onDragStart) take
// the full payload; the stopDrag call sites pass partial payloads (Tree.vue
// relays the trailing fields as optional and a nullable node, TreeNode.vue
// omits scope) — hence the two shapes.
interface TreeDragStartEvent {
  node: TreeNode
  subNodes: TreeNode[]
  index: number
  scope: string | unknown[] | null
}

interface TreeDragStopEvent {
  node: TreeNode | null
  subNodes?: TreeNode[]
  index?: number | null
}

const dragState = reactive<{ isDragging: boolean, dragNode: unknown, dragScope: unknown }>({
  isDragging: false,
  dragNode: null,
  dragScope: null,
})

const dragStartHandlers = new Set<(event: TreeDragStartEvent) => void>()
const dragStopHandlers = new Set<(event: TreeDragStopEvent) => void>()

export function useTreeDragDropService() {
  const startDrag = (event: TreeDragStartEvent) => {
    dragState.isDragging = true
    dragState.dragNode = event.node
    dragState.dragScope = event.scope

    dragStartHandlers.forEach(handler => handler(event))
  }

  const stopDrag = (event: TreeDragStopEvent) => {
    dragState.isDragging = false
    dragState.dragNode = null
    dragState.dragScope = null

    dragStopHandlers.forEach(handler => handler(event))
  }

  const onDragStart = (handler: (event: TreeDragStartEvent) => void) => {
    dragStartHandlers.add(handler)

    return () => dragStartHandlers.delete(handler)
  }

  const onDragStop = (handler: (event: TreeDragStopEvent) => void) => {
    dragStopHandlers.add(handler)

    return () => dragStopHandlers.delete(handler)
  }

  return {
    dragState,
    startDrag,
    stopDrag,
    onDragStart,
    onDragStop,
  }
}
