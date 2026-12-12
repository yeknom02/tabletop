import { isFox, type Side } from '@tabletop/doppelkopf'
import { trickOnTable, type TrickTable } from './trickMotion.js'

// The cards lying face down in a player's pile: every trick they won, the last once it has left
// the table. `keep`: the viewer keeps won tricks on the table until the next lead.
export function wonCardCount(table: TrickTable, playerId: string, keep = true): number {
    const onTable = trickOnTable(table, keep)
    return table.tricks
        .filter((trick) => trick.winnerId === playerId && trick !== onTable)
        .reduce((count, trick) => count + trick.plays.length, 0)
}

// A fox caught from the other side, or one whose side the viewer cannot tell yet.
export type CaughtFox = 'opposing' | 'unknown'

// The foxes (Aces of Diamonds) in a player's pile that another player led or played into their
// tricks: each from the other side, or of a side not yet known. A partner's fox is no catch.
export function caughtFoxes(
    table: TrickTable,
    playerId: string,
    sideOf: (playerId: string) => Side | undefined,
    keep = true
): CaughtFox[] {
    const onTable = trickOnTable(table, keep)
    return table.tricks
        .filter((trick) => trick.winnerId === playerId && trick !== onTable)
        .flatMap((trick) => trick.plays)
        .filter((play) => isFox(play.cardId) && play.playerId !== playerId)
        .flatMap((play): CaughtFox[] => {
            const catcher = sideOf(playerId)
            const owner = sideOf(play.playerId)
            if (catcher === undefined || owner === undefined) {
                return ['unknown']
            }
            return catcher === owner ? [] : ['opposing']
        })
}
