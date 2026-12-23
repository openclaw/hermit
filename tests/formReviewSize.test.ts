import { describe, expect, it } from "bun:test"
import { ComponentType } from "discord-api-types/v10"
import { createElement } from "react"
import { renderToStaticMarkup } from "react-dom/server"
import { formConfigs } from "../forms.config.js"
import { buildFormReviewContainer, formReviewFits } from "../src/forms/reviewButtons.js"
import { FormRoute } from "../src/forms/routes/form.js"

const form = formConfigs.find((config) => config.id === "discord-ban")!
const submission = (appealReason: string, changedSince = "I understand the rules.") => ({
	authProvider: "discord",
	applicantId: "123456789012345678",
	applicantUsername: "applicant",
	createdAt: "2026-06-15T00:00:00.000Z",
	payload: JSON.stringify({
		banReason: "Previous reason",
		caseId: "A-123",
		appealReason,
		changedSince
	})
})

const postedTextLength = (details: ReturnType<typeof submission>) =>
	buildFormReviewContainer(form, { ...details, id: 42 }).serialize().components.reduce((length, component) => {
		if (component.type === ComponentType.TextDisplay) return length + component.content.length
		if (component.type === ComponentType.Section) {
			return component.components.reduce((sum, text) => sum + text.content.length, length)
		}
		return length
	}, 0)

describe("appeal review message size", () => {
	it("accepts exactly 4000 characters and rejects longer combined answers", () => {
		const overhead = postedTextLength(submission("a", "b")) - 2
		const answer = "a".repeat(2000)
		const remaining = "b".repeat(4000 - overhead - answer.length)
		const withinBudget = submission(answer, remaining)
		const overBudget = submission(answer, remaining + "b")
		expect(postedTextLength(withinBudget)).toBe(4000)
		expect(postedTextLength(overBudget)).toBe(4001)
		expect(formReviewFits(form, withinBudget)).toBe(true)
		expect(formReviewFits(form, overBudget)).toBe(false)
	})
})

it("retains editable answers and the read-only context when rendering a form error", () => {
	const html = renderToStaticMarkup(createElement(FormRoute, {
		form,
		session: "test-session",
		user: { username: "applicant" },
		values: { banReason: "Previous reason" },
		answers: { appealReason: "Some <details>" },
		error: "Shorten your answers."
	}))
	expect(html).toContain("Shorten your answers.")
	expect(html).toContain('value="Some &lt;details&gt;"')
	expect(html).toContain('value="Previous reason"')
	expect(html).toContain('value="test-session"')
})

it("keeps a decision visible even when its reason no longer fits alongside the answers", () => {
	const details = submission("a".repeat(3000))
	expect(formReviewFits(form, details)).toBe(true)
	const review = buildFormReviewContainer(form, { ...details, id: 42 }, {
		status: "denied",
		decidedById: "12345",
		decisionReason: "r".repeat(1000),
		actionResult: "No external action required."
	}).serialize()
	const text = review.components.flatMap(component => {
		if (component.type === ComponentType.TextDisplay) return [component.content]
		if (component.type === ComponentType.Section) return component.components.map(part => part.content)
		return []
	}).join("")
	expect(text.length).toBeLessThanOrEqual(4000)
	expect(text).toContain("Rejected by <@12345>")
	expect(text).toContain("No external action required.")
	expect(text).toContain("r".repeat(1000))
	expect(text).toContain("42")
})
