<p align="center">
  <a href="https://tenonui.xyz">
    <img alt="tenonUI: the interface layer your agents can read" src="./.github/assets/banner.png" width="100%">
  </a>
</p>

<p align="center">
  <a href="./LICENSE"><img alt="License: MIT" src="https://img.shields.io/badge/license-MIT-111111?style=flat-square"></a>
  <a href="https://tenonui.xyz/docs/installation"><img alt="shadcn registry" src="https://img.shields.io/badge/shadcn-registry-111111?style=flat-square"></a>
  <img alt="React 19" src="https://img.shields.io/badge/React-19-111111?style=flat-square">
  <img alt="Base UI" src="https://img.shields.io/badge/Base%20UI-1.x-111111?style=flat-square">
  <img alt="Tailwind CSS 4" src="https://img.shields.io/badge/Tailwind%20CSS-4-111111?style=flat-square">
  <img alt="10 free components" src="https://img.shields.io/badge/free%20components-10-0077ff?style=flat-square">
  <a href="https://github.com/CoDesign-Spa27/tenonui/stargazers"><img alt="GitHub stars" src="https://img.shields.io/github/stars/CoDesign-Spa27/tenonui?style=flat-square&color=111111"></a>
</p>

<p align="center">
  <a href="https://tenonui.xyz"><b>Website</b></a>
  &nbsp;&nbsp;|&nbsp;&nbsp;
  <a href="https://tenonui.xyz/docs/components"><b>Components</b></a>
  &nbsp;&nbsp;|&nbsp;&nbsp;
  <a href="https://tenonui.xyz/docs"><b>Docs</b></a>
  &nbsp;&nbsp;|&nbsp;&nbsp;
  <a href="#install"><b>Install</b></a>
  &nbsp;&nbsp;|&nbsp;&nbsp;
  <a href="https://tenonui.xyz/docs/mcp"><b>MCP</b></a>
  &nbsp;&nbsp;|&nbsp;&nbsp;
  <a href="https://tenonui.xyz/docs/pricing"><b>Pro</b></a>
</p>

**Interfaces for AI agents.** tenonUI is a React component library for the moments an agent puts in front of a person: the composer you talk to it through, its reasoning, its tool calls, the files it writes, the approvals it waits on, the context it reads and the work it hands to other agents. Each component is built on [Base UI](https://base-ui.com) and styled with Tailwind CSS, installs with the shadcn CLI or through the MCP server, and lands in your project as source you own.

## Showcase

The free components, captured from [tenonui.xyz](https://tenonui.xyz). Every one installs from this repository at no cost.

<table>
<tr>
<td width="50%" valign="top">
<a href="https://tenonui.xyz/docs/file-request"><picture>
<source media="(prefers-color-scheme: dark)" srcset="./.github/assets/showcase/file-request-dark.png">
<img alt="File Request: Ask for a missing document at the step where an agent needs it." src="./.github/assets/showcase/file-request-light.png" width="100%">
</picture></a>
<br><a href="https://tenonui.xyz/docs/file-request"><b>File Request</b></a><br>
<sub>Ask for a missing document at the step where an agent needs it.</sub>
</td>
<td width="50%" valign="top">
<a href="https://tenonui.xyz/docs/source-conflict"><picture>
<source media="(prefers-color-scheme: dark)" srcset="./.github/assets/showcase/source-conflict-dark.png">
<img alt="Source Conflict: Resolve conflicting claims before an agent uses a source in its answer." src="./.github/assets/showcase/source-conflict-light.png" width="100%">
</picture></a>
<br><a href="https://tenonui.xyz/docs/source-conflict"><b>Source Conflict</b></a><br>
<sub>Resolve conflicting claims before an agent uses a source in its answer.</sub>
</td>
</tr>
<tr>
<td width="50%" valign="top">
<a href="https://tenonui.xyz/docs/structured-output"><picture>
<source media="(prefers-color-scheme: dark)" srcset="./.github/assets/showcase/structured-output-dark.png">
<img alt="Structured Output: Inspect an agent's typed result with field-level validation and copyable JSON." src="./.github/assets/showcase/structured-output-light.png" width="100%">
</picture></a>
<br><a href="https://tenonui.xyz/docs/structured-output"><b>Structured Output</b></a><br>
<sub>Inspect an agent's typed result with field-level validation and copyable JSON.</sub>
</td>
<td width="50%" valign="top">
<a href="https://tenonui.xyz/docs/run-controls"><picture>
<source media="(prefers-color-scheme: dark)" srcset="./.github/assets/showcase/run-controls-dark.png">
<img alt="Run Controls: Pause, resume, stop, or retry an agent run from its current state." src="./.github/assets/showcase/run-controls-light.png" width="100%">
</picture></a>
<br><a href="https://tenonui.xyz/docs/run-controls"><b>Run Controls</b></a><br>
<sub>Pause, resume, stop, or retry an agent run from its current state.</sub>
</td>
</tr>
<tr>
<td width="50%" valign="top">
<a href="https://tenonui.xyz/docs/context-sources"><picture>
<source media="(prefers-color-scheme: dark)" srcset="./.github/assets/showcase/context-sources-dark.png">
<img alt="Context Sources: Choose which files, pages, and notes enter an agent's context, with their token cost visible." src="./.github/assets/showcase/context-sources-light.png" width="100%">
</picture></a>
<br><a href="https://tenonui.xyz/docs/context-sources"><b>Context Sources</b></a><br>
<sub>Choose which files, pages, and notes enter an agent's context, with their token cost visible.</sub>
</td>
<td width="50%" valign="top">
<a href="https://tenonui.xyz/docs/handoff"><picture>
<source media="(prefers-color-scheme: dark)" srcset="./.github/assets/showcase/handoff-dark.png">
<img alt="Handoff: Show which agent owns a delegated task and what it returns." src="./.github/assets/showcase/handoff-light.png" width="100%">
</picture></a>
<br><a href="https://tenonui.xyz/docs/handoff"><b>Handoff</b></a><br>
<sub>Show which agent owns a delegated task and what it returns.</sub>
</td>
</tr>
<tr>
<td width="50%" valign="top">
<a href="https://tenonui.xyz/docs/artifact"><picture>
<source media="(prefers-color-scheme: dark)" srcset="./.github/assets/showcase/artifact-dark.png">
<img alt="Artifact: Preview, copy, download, and compare versions of a file an agent created." src="./.github/assets/showcase/artifact-light.png" width="100%">
</picture></a>
<br><a href="https://tenonui.xyz/docs/artifact"><b>Artifact</b></a><br>
<sub>Preview, copy, download, and compare versions of a file an agent created.</sub>
</td>
<td width="50%" valign="top">
<a href="https://tenonui.xyz/docs/chat-box"><picture>
<source media="(prefers-color-scheme: dark)" srcset="./.github/assets/showcase/chat-box-dark.png">
<img alt="Chat Box: An agent composer: auto-growing input, model and permission selects, an effort slider, attachments, send and stop, and a context bar for workspace, branch and project." src="./.github/assets/showcase/chat-box-light.png" width="100%">
</picture></a>
<br><a href="https://tenonui.xyz/docs/chat-box"><b>Chat Box</b></a><br>
<sub>An agent composer: auto-growing input, model and permission selects, an effort slider, attachments, send and stop, and a context bar for workspace, branch and project.</sub>
</td>
</tr>
<tr>
<td width="50%" valign="top">
<a href="https://tenonui.xyz/docs/thinking"><picture>
<source media="(prefers-color-scheme: dark)" srcset="./.github/assets/showcase/thinking-dark.png">
<img alt="Thinking: The agent's reasoning, shown while it works and folded away after: a live timer, steps that stream in, and a label that reads Thought for 18s." src="./.github/assets/showcase/thinking-light.png" width="100%">
</picture></a>
<br><a href="https://tenonui.xyz/docs/thinking"><b>Thinking</b></a><br>
<sub>The agent's reasoning, shown while it works and folded away after: a live timer, steps that stream in, and a label that reads Thought for 18s.</sub>
</td>
<td width="50%" valign="top">
<a href="https://tenonui.xyz/docs/ask-menu"><picture>
<source media="(prefers-color-scheme: dark)" srcset="./.github/assets/showcase/ask-menu-dark.png">
<img alt="Ask Menu: Right-click anything to ask the agent about it: the menu quotes what you selected, takes a question as you type, shows the exact prompt each action will send, and picks the model or agent to send it to." src="./.github/assets/showcase/ask-menu-light.png" width="100%">
</picture></a>
<br><a href="https://tenonui.xyz/docs/ask-menu"><b>Ask Menu</b></a><br>
<sub>Right-click anything to ask the agent about it: the menu quotes what you selected, takes a question as you type, shows the exact prompt each action will send, and picks the model or agent to send it to.</sub>
</td>
</tr>
</table>

## Contents

- [Why tenonUI](#why-tenonui)
- [Install](#install)
- [Usage](#usage)
- [Use it with your coding agent](#use-it-with-your-coding-agent)
- [Components](#components)
- [tenonUI Pro](#tenonui-pro)
- [Contributing](#contributing)
- [License](#license)

## Why tenonUI

- **Built around agents.** Not a general kit with a chat bubble added: each component exists for something an agent does, and shows its live states (running, waiting on you, failed, done), not just a still.
- **Base UI under the hood.** Menus, selects, popovers, tooltips and dialogs are Base UI parts, so focus, keyboard and screen-reader behaviour come from a library that does them properly.
- **One theme, three looks.** A single `theme.css` of tokens: surfaces, text, the brand colour, agent states, radii, type and motion. Swap the preset (Compact, Soft or Outlined) or tune the tokens and every component follows.
- **Light and dark.** Dark mode follows a `dark` class on `<html>`.
- **Motion with restraint.** Height changes, streaming steps and state changes animate, and all of it stops under `prefers-reduced-motion`.
- **Your agent can install it.** An MCP server lets Claude Code, Cursor, Codex or VS Code search the library, read each component's docs and add it for you.
- **Source you own.** Nothing to import from a package at runtime. The files are yours to read and change.

## Install

### Requirements

- **React 19** and **Tailwind CSS 4**
- A project set up for the shadcn CLI (a `components.json` with the `@/*` alias). Next.js, Vite and React Router all work.

### 1. Set up shadcn

Skip this if your project already has a `components.json`.

```bash
npx shadcn@latest init
```

### 2. Add the theme

Once per project. It adds the tenonUI tokens for light and dark, and maps the shadcn variables onto them so shadcn components you already use keep the same look.

```bash
npx shadcn@latest add https://tenonui.xyz/r/theme.json
```

### 3. Add a component

```bash
npx shadcn@latest add https://tenonui.xyz/r/thinking.json
```

The files land under `components/`, along with anything the component needs, such as the icons or a button.

### Short names

Register the namespace once in `components.json`:

```json
{
  "registries": {
    "@tenonui": "https://tenonui.xyz/r/{name}.json"
  }
}
```

```bash
npx shadcn@latest add @tenonui/thinking
```

### Without the CLI

Copy the component's folder from `components/blocks/`, the parts it uses from `components/ui/` and `components/icons/`, `lib/utils.ts`, and the tokens in `styles/theme.css`, then install the packages listed in `package.json` (Base UI, motion and a few small helpers).

## Usage

```tsx
import { Thinking, ThinkingContent, ThinkingStep, ThinkingTrigger } from "@/components/blocks/thinking"

export function Reasoning({ steps, reasoning }: { steps: string[]; reasoning: boolean }) {
  return (
    <Thinking status={reasoning ? "thinking" : "done"}>
      <ThinkingTrigger />
      <ThinkingContent>
        {steps.map((text, index) => (
          <ThinkingStep key={index}>{text}</ThinkingStep>
        ))}
      </ThinkingContent>
    </Thinking>
  )
}
```

Every component's props, states and keyboard behaviour are on its page, for example [Thinking](https://tenonui.xyz/docs/thinking).

## Use it with your coding agent

Connect the MCP server once, and your coding agent can find the right component, read how it works and install it:

```bash
claude mcp add --transport http tenonui https://tenonui.xyz/mcp
```

For Cursor, Codex and VS Code, the config for each is on the [MCP page](https://tenonui.xyz/docs/mcp). The free components need no key.

## Components

| Name | What it is | Install |
| --- | --- | --- |
| [File Request](https://tenonui.xyz/docs/file-request) | Ask for a missing document at the step where an agent needs it. | `npx shadcn@latest add https://tenonui.xyz/r/file-request.json` |
| [Source Conflict](https://tenonui.xyz/docs/source-conflict) | Resolve conflicting claims before an agent uses a source in its answer. | `npx shadcn@latest add https://tenonui.xyz/r/source-conflict.json` |
| [Structured Output](https://tenonui.xyz/docs/structured-output) | Inspect an agent's typed result with field-level validation and copyable JSON. | `npx shadcn@latest add https://tenonui.xyz/r/structured-output.json` |
| [Run Controls](https://tenonui.xyz/docs/run-controls) | Pause, resume, stop, or retry an agent run from its current state. | `npx shadcn@latest add https://tenonui.xyz/r/run-controls.json` |
| [Context Sources](https://tenonui.xyz/docs/context-sources) | Choose which files, pages, and notes enter an agent's context, with their token cost visible. | `npx shadcn@latest add https://tenonui.xyz/r/context-sources.json` |
| [Handoff](https://tenonui.xyz/docs/handoff) | Show which agent owns a delegated task and what it returns. | `npx shadcn@latest add https://tenonui.xyz/r/handoff.json` |
| [Artifact](https://tenonui.xyz/docs/artifact) | Preview, copy, download, and compare versions of a file an agent created. | `npx shadcn@latest add https://tenonui.xyz/r/artifact.json` |
| [Chat Box](https://tenonui.xyz/docs/chat-box) | An agent composer: auto-growing input, model and permission selects, an effort slider, attachments, send and stop, and a context bar for workspace, branch and project. | `npx shadcn@latest add https://tenonui.xyz/r/chat-box.json` |
| [Thinking](https://tenonui.xyz/docs/thinking) | The agent's reasoning, shown while it works and folded away after: a live timer, steps that stream in, and a label that reads Thought for 18s. | `npx shadcn@latest add https://tenonui.xyz/r/thinking.json` |
| [Ask Menu](https://tenonui.xyz/docs/ask-menu) | Right-click anything to ask the agent about it: the menu quotes what you selected, takes a question as you type, shows the exact prompt each action will send, and picks the model or agent to send it to. | `npx shadcn@latest add https://tenonui.xyz/r/ask-menu.json` |

## tenonUI Pro

25 more components and blocks, among them Delivery Receipt, Task Queue, Model Route, Memory Suggestion, Agent Budget, and Agent Memory, are part of [tenonUI Pro](https://tenonui.xyz/docs/pricing): $69, paid once, with every update after it. Their source isn't in this repository.

## Contributing

Found a bug, or missing a component your agent needs? [Open an issue](https://github.com/CoDesign-Spa27/tenonui/issues/new). The files here are copied from the tenonUI source on each release, so fixes land through issues rather than pull requests.

## License

Everything in this repository is [MIT licensed](./LICENSE): use it in personal and commercial projects. Brand marks shown in the examples belong to their owners and are only sample content.

---

<div align="center">

If tenonUI saves you time, a star helps other people find it.

Made by [@stoicdesignn](https://x.com/stoicdesignn)

</div>
