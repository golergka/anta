// Render urgent inline feedback with Anta Banner's actions and dismissal behavior.
import { Banner, type BannerProps } from './Banner'

export type AlertProps = Omit<BannerProps, 'role'>

/** Show an urgent inline message that assistive technology announces immediately.
 *  Alert uses the same content, actions, and dismissal props as Banner. */
export const Alert = (props: AlertProps) => <Banner {...props} role="alert" />
