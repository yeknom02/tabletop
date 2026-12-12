import { assert, type Visibility } from '@tabletop/common'
import { describe, expect, it } from 'vitest'
import { Call } from '../model/announcements.js'
import { DoppelkopfGameStateValidator } from '../model/gameState.js'
import { startTestGame, type TestSession } from '../util/testHelper.js'
import { DoppelkopfRuntime } from './runtime.js'

function perspectives(session: TestSession): Visibility.Perspective[] {
    return [
        { kind: 'spectator' },
        ...session.state.turnManager.turnOrder.map(
            (playerId) => ({ kind: 'player', playerId }) as const
        )
    ]
}

function project(session: TestSession, perspective: Visibility.Perspective) {
    const state = session.state
    assert(DoppelkopfGameStateValidator.Check(state), 'The test game is canonical')
    return DoppelkopfRuntime.visibility.state.project(state, perspective, {
        config: session.game.config
    })
}

describe('what each Perspective sees', () => {
    it('shows each player only their own hand', () => {
        const session = startTestGame()
        for (const perspective of perspectives(session)) {
            const view = project(session, perspective)
            for (const player of view.players) {
                const own =
                    perspective.kind === 'player' && perspective.playerId === player.playerId
                expect(player.hand !== undefined).toBe(own)
                expect(player.handCount).toBe(12)
            }
            expect(() => DoppelkopfRuntime.hydrator.hydrateState(view)).not.toThrow()
        }
    })

    it('tells nobody a side that has not been shown', () => {
        const session = startTestGame()
        for (const perspective of perspectives(session)) {
            const state = DoppelkopfRuntime.hydrator.hydrateState(project(session, perspective))
            for (const playerId of session.state.turnManager.turnOrder) {
                expect(state.publicSideOf(playerId)).toBeUndefined()
            }
        }
    })

    it('shows an announcement, and the side it names, to everyone', () => {
        const session = startTestGame()
        const [playerId] = session.hydrated().seats()
        const [action] = session.announce(playerId, Call.Side)
        for (const perspective of perspectives(session)) {
            const seen = DoppelkopfRuntime.visibility.actions.project(action, perspective, {
                config: session.game.config
            })
            expect(seen).toMatchObject({
                call: Call.Side,
                metadata: { side: session.hydrated().sideOf(playerId) }
            })
            expect(project(session, perspective).announcements).toEqual(session.state.announcements)
        }
    })
})
