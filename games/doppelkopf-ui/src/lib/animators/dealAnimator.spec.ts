import { describe, expect, it } from 'vitest'
import { dealOrder } from './dealAnimator.js'

describe('the deal', () => {
    it('goes round four times from the dealer’s left', () => {
        const order = dealOrder(['a', 'b', 'c', 'd'], 'b')
        expect(order).toHaveLength(16)
        expect(order.slice(0, 5)).toEqual(['c', 'd', 'a', 'b', 'c'])
    })
})
