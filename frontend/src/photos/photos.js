import { t } from '../i18n/i18n'
import harvest from './harvest.webp'
import maize from './maize.webp'
import tea from './tea.webp'
import terraces from './terraces.webp'

const BY_SA = { name: 'CC BY-SA 4.0', url: 'https://creativecommons.org/licenses/by-sa/4.0/' }
const CC0 = { name: 'CC0', url: 'https://creativecommons.org/publicdomain/zero/1.0/' }
const commons = (file) => `https://commons.wikimedia.org/wiki/File:${encodeURIComponent(file.replaceAll(' ', '_'))}`

/**
 * Photos of farming in Rwanda, from Wikimedia Commons, made smaller. The CC BY-SA licence asks us to name who took
 * them, so PhotoCredits (at the end of the profile settings) lists every photo here: add a photo and its credit
 * together. The login page, where nobody can open the credits yet, only shows a CC0 photo, which asks for none.
 * `position` is the part that stays in view when a banner cuts the photo.
 */
export const PHOTOS = {
  terraces: {
    src: terraces,
    position: '50% 45%',
    get title() {
      return t('A hill with terraces')
    },
    author: 'Peace Batuma',
    page: commons('A hill with terraces.jpg'),
    licence: BY_SA,
  },
  maize: {
    src: maize,
    position: '75% 28%',
    get title() {
      return t('Maize at sunset')
    },
    author: 'Peace Batuma',
    page: commons('Fresh maize plantation with Sunset view.jpg'),
    licence: BY_SA,
  },
  harvest: {
    src: harvest,
    position: '50% 44%',
    get title() {
      return t('A harvest celebration')
    },
    author: 'Nibeza',
    page: commons('Harvest celebration in Rwanda.jpg'),
    licence: CC0,
  },
  tea: {
    src: tea,
    position: '45% 62%',
    get title() {
      return t('Picking tea in Nyabihu')
    },
    author: 'Germain92',
    page: commons('Tea Harvest in Rwanda.jpg'),
    licence: CC0,
  },
}
