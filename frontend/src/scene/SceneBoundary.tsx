import { Component, type ReactNode } from 'react'

type SceneBoundaryProps = {
  children: ReactNode
  onFailure: () => void
}

export class SceneBoundary extends Component<
  SceneBoundaryProps,
  { failed: boolean }
> {
  state = { failed: false }

  static getDerivedStateFromError() {
    return { failed: true }
  }

  componentDidCatch() {
    this.props.onFailure()
  }

  render() {
    if (this.state.failed) return null
    return this.props.children
  }
}
