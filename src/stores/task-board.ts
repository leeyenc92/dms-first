import { computed, ref } from 'vue'
import { defineStore } from 'pinia'
import type { VTagColor } from '/@src/components/base/VTag.vue'

export type TaskPriority = 'Critical' | 'High' | 'Medium' | 'Low'
export type TaskColumnId = 'todo' | 'in-progress' | 'review' | 'done'

export interface TaskCard {
  id: string
  title: string
  matterId: string
  matter: string
  assignee: string
  due: string
  priority: TaskPriority
  createdAt: string
}

export interface TaskColumn {
  id: TaskColumnId
  name: string
  color: VTagColor
  tasks: TaskCard[]
}

export const useTaskBoardStore = defineStore('task-board', () => {
  const board = ref<TaskColumn[]>([
    {
      id: 'todo',
      name: 'To Do',
      color: 'info',
      tasks: [
        {
          id: 'TASK-4101',
          title: 'Draft shareholder resolution',
          matterId: 'MAT-1024',
          matter: 'ABC Holdings Acquisition',
          assignee: 'Joyce Lim',
          due: '2025-11-13',
          priority: 'High',
          createdAt: '2025-11-09T08:12:00',
        },
        {
          id: 'TASK-4102',
          title: 'Compile disclosure bundle',
          matterId: 'MAT-1025',
          matter: 'Tan vs Lee Litigation',
          assignee: 'Intern Team',
          due: '2025-11-14',
          priority: 'Medium',
          createdAt: '2025-11-10T10:42:00',
        },
      ],
    },
    {
      id: 'in-progress',
      name: 'In Progress',
      color: 'warning',
      tasks: [
        {
          id: 'TASK-4103',
          title: 'Review CMS meeting notes',
          matterId: 'MAT-1026',
          matter: 'KLCC Lease Renewal',
          assignee: 'Aisha Rahman',
          due: '2025-11-12',
          priority: 'High',
          createdAt: '2025-11-08T14:05:00',
        },
      ],
    },
    {
      id: 'review',
      name: 'For Review',
      color: 'primary',
      tasks: [
        {
          id: 'TASK-4104',
          title: 'Approve SPA final draft',
          matterId: 'MAT-1024',
          matter: 'ABC Holdings Acquisition',
          assignee: 'Lim Wei Jian',
          due: '2025-11-12',
          priority: 'Critical',
          createdAt: '2025-11-08T17:33:00',
        },
      ],
    },
    {
      id: 'done',
      name: 'Completed',
      color: 'success',
      tasks: [
        {
          id: 'TASK-4099',
          title: 'File affidavit with court',
          matterId: 'MAT-1025',
          matter: 'Tan vs Lee Litigation',
          assignee: 'Hamzah Malik',
          due: '2025-11-11',
          priority: 'High',
          createdAt: '2025-11-06T09:02:00',
        },
      ],
    },
  ])

  const overdueTasks = computed(() => {
    const today = new Date()
    return board.value
      .flatMap(column => column.tasks)
      .filter(task => {
        const dueDate = new Date(task.due)
        return dueDate < today && columnForTask(task.id)?.id !== 'done'
      })
  })

  const dueSoon = computed(() => {
    const today = new Date()
    const inThreeDays = new Date(today)
    inThreeDays.setDate(today.getDate() + 3)
    return board.value
      .flatMap(column => column.tasks)
      .filter(task => {
        const dueDate = new Date(task.due)
        return dueDate >= today && dueDate <= inThreeDays
      })
  })

  function columnForTask(taskId: string) {
    return board.value.find(column => column.tasks.some(task => task.id === taskId))
  }

  function createTask(payload: {
    title: string
    matterId: string
    matter: string
    assignee: string
    due: string
    priority: TaskPriority
  }) {
    const id = `TASK-${Math.floor(5000 + Math.random() * 4000)}`
    const newTask: TaskCard = {
      id,
      title: payload.title,
      matterId: payload.matterId,
      matter: payload.matter,
      assignee: payload.assignee,
      due: payload.due,
      priority: payload.priority,
      createdAt: new Date().toISOString(),
    }
    const todoColumn = board.value.find(column => column.id === 'todo')
    todoColumn?.tasks.unshift(newTask)
    return newTask
  }

  function moveTask(taskId: string, targetColumnId: TaskColumnId) {
    const sourceColumn = columnForTask(taskId)
    if (!sourceColumn || sourceColumn.id === targetColumnId) return
    const taskIndex = sourceColumn.tasks.findIndex(task => task.id === taskId)
    if (taskIndex === -1) return
    const [task] = sourceColumn.tasks.splice(taskIndex, 1)
    const targetColumn = board.value.find(column => column.id === targetColumnId)
    targetColumn?.tasks.unshift(task)
  }

  return {
    board,
    overdueTasks,
    dueSoon,
    createTask,
    moveTask,
  }
})

