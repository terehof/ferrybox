import { DemoButton } from '@/components/ui/DemoButton'
import { LOGIN_NOTE } from '@/config/site'

export function LoginLink() {
  return (
    <DemoButton variant="ghost" size="sm" note={LOGIN_NOTE}>
      Log in
    </DemoButton>
  )
}
