# Healthcare Seesaw — Product Vision

**Status:** Working document. Reflects thinking as of March 2026.

---

## What Is This?

The Healthcare Seesaw is a framework for understanding how forces move through the healthcare system. It answers a simple question that's surprisingly hard to think through: **when something changes in healthcare, who benefits, who gets hurt, and why?**

It's two things:

1. **A mental model** — like Porter's Five Forces, but built for healthcare's unique dynamics. A vocabulary and set of principles that anyone can learn and apply to any healthcare scenario.

2. **An AI-powered tool** — punch in a scenario, get back a structured analysis using the framework. The tool teaches the mental model through repeated use.

The mental model works without the tool (just like SWOT works without a grid). The tool makes the mental model accessible and repeatable.

---

## The One-Line Version

**A framework for understanding how forces move through the healthcare system — who has weight, who has leverage, and what keeps moving.**

---

## Why Healthcare Needs Its Own Framework

Standard business frameworks (Porter's, SWOT, etc.) assume a functioning market. Healthcare is structurally different:

- **The payer isn't the consumer.** Insurance decouples decisions from costs.
- **The supplier tells you what to buy.** Providers prescribe; patients comply.
- **The regulator is also the biggest customer.** Government is both payer and rulemaker.
- **The product can't be refused.** Nobody opts out of needing healthcare.
- **Information asymmetry is structural, not a market failure.** It's how the system operates.

No existing framework accounts for these dynamics. The seesaw is built from the ground up for this system.

---

## Who Is This For?

**Primary audience: People who want to UNDERSTAND healthcare dynamics.**

- Policy researchers trying to map stakeholder impacts
- Healthcare professionals who sense trade-offs but can't articulate them
- Journalists and explainers illustrating policy consequences
- Students and educators in health policy programs
- Consultants doing stakeholder analysis

**What they have in common:** They know healthcare is interconnected but lack a structured way to think through the connections. They want to see the full picture, not just one stakeholder's view.

**What they're NOT looking for:** Enterprise analytics, precise forecasting, or data-driven dashboards. This is a thinking tool, not a data tool.

---

## What the Tool Produces

When a user inputs a healthcare scenario, the tool generates a three-layer output:

### Layer 1: The Visual (The Hook)
The five-seat seesaw showing relative displacement — who moved, how far, in what direction. Simple, immediate, visually intuitive. This is what draws people in and makes the framework tangible. Seats sized by mass, showing the mechanical reality at a glance.

### Layer 2: The Physics Reading (The Framework)
A structured analysis using the seesaw physics vocabulary:
- Where's the force and what lever is it applied through? (Torque)
- Who can resist and who gets displaced? (Mass)
- Does this sustain itself or snap back? (Momentum)

This is where the framework lives. Every analysis follows the same structure, which teaches users to think in these terms.

### Layer 3: The Uncomfortable Insight (The Value)
The second-order effect nobody saw. The gap between what a policy is designed to do and what actually happens given the power dynamics. Example: "This policy theoretically benefits patients, but the connection between patients and every other seat is so loose that the benefits won't reach them."

This is what makes people come back. This is the X-ray.

---

## What Makes It Resonate

Based on user conversations, people respond to:

1. **Seeing all five stakeholders at once.** Most analysis looks at one or two. Seeing the full system is an "aha" moment.

2. **The seesaw metaphor itself.** Instantly communicates trade-offs. Doesn't need explanation.

3. **The AI-generated analysis.** Punching in a scenario and getting a sophisticated multi-stakeholder breakdown feels powerful.

4. **Second-order effects across timeframes.** Seeing how something unfolds from 1 year to 5 years to 10 years — the time dimension — reveals dynamics you wouldn't see otherwise.

5. **The gap between intention and reality.** Showing that a well-designed policy can fail because of power dynamics. That's the uncomfortable truth that makes the tool feel honest.

---

## What This Is NOT

- **Not a prediction engine.** It models dynamics, not outcomes. It says "this is how the forces work," not "this will happen with 73% probability."
- **Not a data platform.** No real-time data feeds, no claims analysis, no market sizing. It's analytical, not empirical.
- **Not a decision-maker.** It illuminates trade-offs so humans can make better decisions. It doesn't recommend.
- **Not partisan.** It shows dynamics, not prescriptions. It should be equally useful to someone who wants Medicare for All and someone who wants full deregulation.

---

## The Core Experience

1. User describes a healthcare scenario (free text, minimal structured inputs)
2. AI classifies the scenario and applies the seesaw physics framework
3. Tool produces the three-layer output: visual + physics reading + insight
4. User explores across three timeframes: immediate, 5-year, 10-year
5. Over repeated use, user internalizes the framework and starts applying it independently

The goal isn't just to answer "what happens if X?" The goal is to teach people a way of thinking about healthcare dynamics that they carry with them.

---

*This document defines what we're building and why. For the analytical framework itself, see FRAMEWORK.md. For key decisions, see DECISIONS.md.*
