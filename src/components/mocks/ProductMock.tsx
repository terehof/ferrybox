import { ApprovalsMock } from './ApprovalsMock'
import { InvoiceMock } from './InvoiceMock'
import { PortalMock } from './PortalMock'
import { ReviewMock } from './ReviewMock'

const MOCKS = {
  portal: PortalMock,
  review: ReviewMock,
  approvals: ApprovalsMock,
  invoice: InvoiceMock,
}

export type ProductMockName = keyof typeof MOCKS

export function isProductMock(name: string): name is ProductMockName {
  return name in MOCKS
}

/** HTML/CSS product screens: crisp at any size, themed by the semantic tokens, no image requests. */
export function ProductMock({
  name,
  eager,
}: {
  name: ProductMockName
  eager?: boolean | undefined
}) {
  const Mock = MOCKS[name]
  return <Mock eager={eager} />
}
