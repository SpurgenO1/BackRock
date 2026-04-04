/**
 * Fulfillment badges — light UI, readable contrast.
 */
import { sf } from '../theme/storefront.js'

export function getAvailabilityInfo(type) {
  switch (type) {
    case 'out_of_stock':
      return {
        label: 'Out of stock',
        color: '#B91C1C',
        background: '#FEF2F2',
        border: '#FECACA',
      }
    case 'in_stock':
      return {
        label: 'In stock',
        color: '#166534',
        background: '#DCFCE7',
        border: '#BBF7D0',
      }
    case 'print_on_demand':
      return {
        label: 'Made to order',
        color: '#1E40AF',
        background: '#EFF6FF',
        border: '#BFDBFE',
      }
    case 'custom_order':
      return {
        label: 'Custom order',
        color: sf.textMuted,
        background: sf.hoverGray,
        border: sf.border,
      }
    default:
      return {
        label: 'See details',
        color: sf.textMuted,
        background: sf.hoverGray,
        border: sf.border,
      }
  }
}
