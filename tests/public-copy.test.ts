import { describe, expect, it } from 'vitest'
import { shopMenu } from '@/data/menu'
import { priceForTreatmentTitle } from '@/data/homeTreatmentPrice'
import { aboutParagraphs, contactLead, heroSupport, studioLead } from '@/lib/publicCopy'

describe('homepage copy', () => {
  it('keeps the slogan out of the studio lead and the coupe line out of the hero', () => {
    expect(studioLead('Knippen, scheren, baard. Voorstreek, Leeuwarden. A man’s world.')).toBe(
      'Knippen, scheren, baard. Voorstreek, Leeuwarden.',
    )
    expect(heroSupport('Trendy haircuts. Hot towel straight razor. Elke coupe op maat.')).toBe(
      'Trendy haircuts. Hot towel straight razor.',
    )
    expect(contactLead('Afspraak, vragen of collab. Voorstreek 18.')).toBe('Afspraak, vragen of collab.')
  })

  it('reads Haircut, Baard and Kids prices from the shop menu', () => {
    expect(priceForTreatmentTitle('Haircut', shopMenu)).toBe('€30')
    expect(priceForTreatmentTitle('Baard', shopMenu)).toBe('€20')
    expect(priceForTreatmentTitle('Kids', shopMenu)).toBe('€22')
  })

  it('drops the repeated look sentence from about copy', () => {
    expect(
      aboutParagraphs([
        'Elke coupe is maatwerk: knippen, scheren en baard.',
        'Wij geven je de look die past bij persoonlijkheid, stijl en gezichtsvorm. Ook de verzorging van haar, baard en gezicht.',
      ]),
    ).toEqual(['Elke coupe is maatwerk: knippen, scheren en baard.'])
  })
})
