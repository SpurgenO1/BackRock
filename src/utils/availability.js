/**
 * Fulfillment badges — monochrome only (editorial retail).
 */
import { colors } from '../theme/colors.js'

export function getAvailabilityInfo(type) {
  switch (type) {
    case 'in_stock':
      return {
        label: 'In stock — ready to ship',
        color: colors.textPrimary,
        background: colors.surface,
      }
    case 'print_on_demand':
      return {
        label: 'Made when you order',
        color: colors.textPrimary,
        background: colors.surface,
      }
    case 'custom_order':
      return {
        label: 'Custom — partner fulfillment',
        color: colors.textPrimary,
        background: colors.borderGray,
      }
    default:
      return {
        label: 'See details',
        color: colors.textSecondary,
        background: colors.bgLight,
      }
  }
}
