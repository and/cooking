// @vitest-environment jsdom
import { cleanup, render, screen, waitFor, within } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'
import App from './App'
import { dishById } from './data/dishes'
import { lessonQuestions } from './progress'
import { TimersProvider } from './TimersProvider'

// The first-time journey, start to finish, as a person would do it: answer the welcome questions,
// open the first lesson, learn, answer the questions, cook with a timer, say how it went, and see
// it on Today. If this breaks, a first-time user is stuck.

vi.mock('./useAppUpdate', () => ({ useAppUpdate: () => ({ needRefresh: false, reload: () => {} }) }))

beforeEach(() => {
  localStorage.clear()
  history.replaceState(null, '', '/cooking/#today')
  window.scrollTo = vi.fn() as unknown as typeof window.scrollTo
  window.matchMedia = ((q: string) => ({ matches: false, media: q, addEventListener: () => {}, removeEventListener: () => {}, addListener: () => {}, removeListener: () => {}, dispatchEvent: () => false, onchange: null })) as unknown as typeof window.matchMedia
})
afterEach(() => cleanup())

const app = () => render(<TimersProvider><App /></TimersProvider>)

describe('first-time journey', () => {
  it('welcome → first lesson → cook with a timer → say how it went → see it on Today', async () => {
    const user = userEvent.setup()
    app()

    // 1. Welcome: two questions
    expect(screen.getByRole('heading', { name: /What do you want to learn to cook/ })).toBeTruthy()
    await user.click(screen.getByRole('button', { name: /Continue/ }))
    expect(screen.getByRole('heading', { name: /Do pictures help you learn/ })).toBeTruthy()
    await user.click(screen.getByRole('button', { name: /No, numbers are fine/ }))
    expect(screen.queryByRole('dialog')).toBeNull()

    // 2. Today suggests the first recipe
    expect(screen.getByRole('heading', { name: /Start here/ })).toBeTruthy()
    expect(screen.getByRole('heading', { name: 'Plain toor dal' })).toBeTruthy()
    await user.click(screen.getByRole('button', { name: /Start lesson/ }))

    // 3. Learn
    expect(screen.getByRole('heading', { level: 2, name: 'Plain toor dal' })).toBeTruthy()
    expect(screen.getByText('You’ll need')).toBeTruthy()
    await user.click(screen.getByRole('button', { name: /I’ve read it/ }))

    // 4. Check: the questions are only on what was taught; answer them all correctly
    const questions = lessonQuestions(dishById.plainDal, new Set())
    expect(questions.length).toBeGreaterThanOrEqual(2)
    expect((screen.getByRole('button', { name: /Go cook/ }) as HTMLButtonElement).disabled).toBe(true)
    for (const { question } of questions) await user.click(screen.getByRole('button', { name: question.options[question.right] }))
    await user.click(screen.getByRole('button', { name: /Go cook/ }))

    // 5. Cook: cookware first, then a timer that shows on the timer bar
    expect(screen.getByText(/Get these out first/)).toBeTruthy()
    const timers = screen.getByText('TIMERS').parentElement!
    await user.click(within(timers).getAllByRole('button', { name: 'Start' })[0])
    expect(screen.getByRole('complementary', { name: /Running timers/ })).toBeTruthy()
    await user.click(screen.getByRole('button', { name: /Cooked it/ }))

    // 6. How did it go?
    await user.type(screen.getByLabelText(/One thing to fix next time/), 'Add less water')
    await user.click(screen.getByRole('button', { name: 'Save' }))
    expect(screen.getByText(/Plain toor dal cooked/)).toBeTruthy()

    // 7. Today shows the dish you made and the note for next time
    await user.click(screen.getByRole('button', { name: /Back to Today/ }))
    expect(screen.getByRole('heading', { name: /Dishes you’ve made/ })).toBeTruthy()
    expect(screen.getByText(/Add less water/)).toBeTruthy()

    // 8. It was saved on this device
    const saved = JSON.parse(localStorage.getItem('cft:cooklogs') ?? '[]')
    expect(saved).toHaveLength(1)
    expect(saved[0]).toMatchObject({ dishId: 'plainDal', fixNext: 'Add less water' })
  })

  it('a returning visitor goes straight to Today (no welcome), and the timer from last time is still there', async () => {
    localStorage.setItem('cft:cuisines', JSON.stringify(['kerala']))
    localStorage.setItem('cft:visual', 'false')
    localStorage.setItem('cft:timers', JSON.stringify([{ id: 'plainDal:Pressure cook', dishId: 'plainDal', dishName: 'Plain toor dal', label: 'Pressure cook', seconds: 900, endsAt: Date.now() + 600_000, left: 600, rung: false }]))
    app()
    expect(screen.queryByRole('dialog')).toBeNull()
    expect(await screen.findByRole('complementary', { name: /Running timers/ })).toBeTruthy()
    expect(screen.getByText('Pressure cook')).toBeTruthy()
  })

  it('every main screen opens without crashing, for a Kerala-only vegetarian', async () => {
    localStorage.setItem('cft:cuisines', JSON.stringify(['kerala']))
    localStorage.setItem('cft:diet', JSON.stringify('veg'))
    localStorage.setItem('cft:visual', 'false')
    const user = userEvent.setup()
    app()
    for (const name of ['Path', 'Skill map', 'Recipes', 'Fridge', 'Troubleshooting', 'Appendix', 'Credits', 'Today']) {
      await user.click(within(screen.getByRole('navigation', { name: 'Main' })).getByRole('button', { name }))
      await waitFor(() => expect(screen.getAllByRole('heading').length).toBeGreaterThan(1))
    }
  })
})
