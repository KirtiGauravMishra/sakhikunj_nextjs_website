"use client";
import { Component, type ReactNode } from "react";
/** Where 3D cannot run, the picture underneath stays and the page goes on. */
export class Safe extends Component<{ children: ReactNode }, { dead: boolean }> {
  state = { dead: false };
  static getDerivedStateFromError() { return { dead: true }; }
  render() { return this.state.dead ? null : this.props.children; }
}
