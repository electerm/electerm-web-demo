import { ApiOutlined } from '@ant-design/icons'
import { Button, Tooltip } from 'antd'

// There is no manage-ssh-tunnel endpoint in the mock server.
export default function SshTunnelControl () {
  const title = window.translate('sshTunnel') + ' (unavailable in the web demo)'
  return (
    <Tooltip title={title}>
      <Button type='text' size='small' className='sess-icon' aria-label={title} aria-disabled='true' icon={<ApiOutlined />} />
    </Tooltip>
  )
}
