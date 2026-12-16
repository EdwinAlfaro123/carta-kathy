import { useCallback, useReducer } from 'react'

export type Stage = 'falling' | 'sealed' | 'opening' | 'reading'

type Action = 'land' | 'open' | 'finishOpening'

// Solo hacia delante: cada acción vale desde un único estado.
const STEPS: Record<Action, [from: Stage, to: Stage]> = {
  land: ['falling', 'sealed'],
  open: ['sealed', 'opening'],
  finishOpening: ['opening', 'reading'],
}

function reducer(stage: Stage, action: Action): Stage {
  const [from, to] = STEPS[action]
  return stage === from ? to : stage
}

export function useStage() {
  const [stage, dispatch] = useReducer(reducer, 'falling')
  const land = useCallback(() => dispatch('land'), [])
  const open = useCallback(() => dispatch('open'), [])
  const finishOpening = useCallback(() => dispatch('finishOpening'), [])
  return { stage, land, open, finishOpening }
}
