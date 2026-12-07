import { describe, expect, it } from 'vitest'
import { shopMenu } from '@/data/menu'
import { priceForTreatmentTitle } from '@/data/homeTreatmentPrice'

describe('homepage copy', () => {
  it('reads Haircut, Baard and Kids prices from the shop menu', () => {
    expect(priceForTreatmentTitle('Haircut', shopMenu)).toBe('€30')
    expect(priceForTreatmentTitle('Baard', shopMenu)).toBe('€20')
    expect(priceForTreatmentTitle('Kids', shopMenu)).toBe('€22')
  })
})
