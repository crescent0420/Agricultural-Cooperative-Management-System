import harvest from './harvest.webp'
import tea from './tea.webp'
import terraces from './terraces.webp'
import wheat from './wheat.webp'

/**
 * Photos of farming in Rwanda, from Wikimedia Commons, made smaller. All four are CC0: free to use without naming
 * the photographer. Before adding a photo, check its licence; most others must be credited on the site.
 * `position` is the part that stays in view when a banner cuts the photo.
 */
export const PHOTOS = {
  // commons.wikimedia.org/wiki/File:Gishwati_Farmland,_Western_Rwanda.jpg, by Synkubito
  terraces: { src: terraces, position: '50% 62%' },
  // commons.wikimedia.org/wiki/File:Ingano_Zirigusarurwa_04.jpg, by Fikiri-jenly
  wheat: { src: wheat, position: '50% 28%' },
  // commons.wikimedia.org/wiki/File:Harvest_celebration_in_Rwanda.jpg, by Nibeza
  harvest: { src: harvest, position: '50% 44%' },
  // commons.wikimedia.org/wiki/File:Tea_Harvest_in_Rwanda.jpg, by Germain92
  tea: { src: tea, position: '45% 62%' },
}
