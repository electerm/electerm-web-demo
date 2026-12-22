/**
 * file/folder select dialog component
 */

import { Component } from 'react'
import {
  Modal,
  Spin,
  notification,
  Pagination,
  Button,
  ConfigProvider
} from 'antd'
import FileItem from './file-item'
import AddressBar from '../electerm-react/components/sftp/address-bar'
import isValidPath from '../electerm-react/common/is-valid-path'
import {
  maxSftpHistory,
  typeMap
} from '../electerm-react/common/constants'
import { resolve } from '../web-components/path'
import { createLocationHistory } from '../electerm-react/components/sftp/location-history'
import '../electerm-react/components/sftp/sftp.styl'
import './file-select-dialog.styl'

const s = window.translate

export default class FileSelectDialog extends Component {
  constructor (props) {
    super(props)
    const p = window.localStorage.getItem(this.lsKey) || window.et.home
    this.state = {
      loading: false,
      page: 1,
      localShowHiddenFile: false,
      fileSelected: null,
      pageSize: 100,
      localInputFocus: false,
      list: [],
      localPathTemp: p,
      localPath: p
    }
  }

  componentDidMount () {
    this.localList()
  }

  lsKey = 'dialog-start-path'
  history = createLocationHistory(undefined, maxSftpHistory)

  handlePageChange = (page, pageSize) => {
    this.setState({ page, pageSize })
  }

  handlePageSizeChange = (k, pageSize) => {
    this.setState({ pageSize })
  }

  handleLocalPathChange = (e) => {
    this.setState({ localPath: e.target.value })
  }

  handleClose = () => {
    window.postMessage({
      type: 'closeDialog'
    }, '*')
  }

  handleSubmit = () => {
    const { fileSelected, localPath } = this.state
    const p = fileSelected
      ? resolve(localPath, fileSelected.name)
      : localPath
    window.postMessage({
      type: 'handleDialog',
      data: [p]
    }, '*')
  }

  localList = async () => {
    this.setState({ loading: true, fileSelected: null })
    const { localPath } = this.state
    const { opts } = this.props
    const func = opts.properties?.includes('openDirectory')
      ? window.fs.readdirOnly
      : window.fs.readdirAndFiles
    const list = await func(localPath)
      .catch((err) => {
        console.log(err)
        return []
      })
    this.history.remember(localPath)
    this.updateLs(localPath)
    this.setState({ list, loading: false, page: 1 })
  }

  onChange = e => {
    this.setState({
      localPathTemp: e.target.value
    })
  }

  onInputBlur = (type) => {
    this.inputFocus = false
    this.timer4 = setTimeout(() => {
      this.setState({
        [type + 'InputFocus']: false
      })
    }, 200)
  }

  onInputFocus = (type) => {
    this.setState({
      [type + 'InputFocus']: true
    })
    this.inputFocus = true
  }

  onGoto = (type, e) => {
    e && e.preventDefault()
    const n = `${type}Path`
    const nt = n + 'Temp'
    const np = this.state[nt]
    if (!isValidPath(np)) {
      return notification.warning({
        message: 'path not valid'
      })
    }
    this.updateLs(np)
    this.setState({
      [n]: np
    }, this[`${type}List`])
  }

  updateLs = (np = this.state.localPath) => {
    window.localStorage.setItem(this.lsKey, np)
  }

  toggleShowHiddenFile = type => {
    const prop = `${type}ShowHiddenFile`
    const b = this.state[prop]
    this.setState({
      [prop]: !b
    })
  }

  onClickHistory = (type, path) => {
    const n = `${type}Path`
    this.setState({
      [n]: path,
      [`${n}Temp`]: path
    }, this[`${type}List`])
  }

  goParent = (type) => {
    const n = `${type}Path`
    const p = this.state[n]
    const np = resolve(p, '..')
    if (np !== p) {
      this.updateLs(np)
      this.setState({
        [n]: np,
        [n + 'Temp']: np
      }, this[`${type}List`])
    }
  }

  handleClickFile = item => {
    this.setState({
      fileSelected: item
    })
  }

  handleDbClickFile = (item) => {
    if (!item.isDirectory) {
      return false
    }
    const { localPath } = this.state
    const np = resolve(localPath, item.name)
    this.setState({
      localPath: np,
      localPathTemp: np
    }, this.localList)
  }

  renderHeader () {
    const {
      localPath,
      localPathTemp,
      loading,
      localInputFocus,
      localShowHiddenFile
    } = this.state
    const props = {
      type: typeMap.local,
      onChange: this.onChange,
      onInputBlur: this.onInputBlur,
      onInputFocus: this.onInputFocus,
      onGoto: this.onGoto,
      localInputFocus,
      localPath,
      localShowHiddenFile,
      toggleShowHiddenFile: this.toggleShowHiddenFile,
      localPathTemp,
      history: this.history,
      navigate: this.onClickHistory,
      gotoHome: type => this.onClickHistory(type, window.et.home),
      handleUploadFromBrowser: () => notification.info({ message: 'Uploads are unavailable in the web demo.' }),
      goParent: this.goParent,
      loadingSftp: loading
    }
    return (
      <div className='file-dialog-header'>
        <AddressBar
          {...props}
        />
      </div>
    )
  }

  renderFooter () {
    const { properties = [] } = this.props.opts
    const { fileSelected } = this.state
    const disabled = properties.includes('openFile') && !fileSelected
    return (
      <div className='fix'>
        <div className='fleft'>
          {this.renderPager()}
        </div>
        <div className='fright'>
          <Button
            type='primary'
            className='iblock mg1r'
            onClick={this.handleClose}
          >
            {s('cancel')}
          </Button>
          <Button
            type='primary'
            className='iblock'
            onClick={this.handleSubmit}
            disabled={disabled}
          >
            {s('submit')}
          </Button>
        </div>
      </div>
    )
  }

  renderList () {
    const { list, fileSelected, page, pageSize } = this.state
    const all = list.slice((page - 1) * pageSize, page * pageSize)
    return (
      <div className='file-dialog-list-wrap'>
        {
          all.map((item, i) => {
            return (
              <FileItem
                file={item}
                key={item.name}
                selected={fileSelected}
                onDbClick={this.handleDbClickFile}
                onClick={this.handleClickFile}
              />
            )
          })
        }
      </div>
    )
  }

  renderPager () {
    const {
      page,
      pageSize,
      list
    } = this.state
    const len = list.length
    if (len <= pageSize) {
      return null
    }
    return (
      <Pagination
        total={len}
        page={page}
        pageSize={pageSize}
        onChange={this.handlePageChange}
        onShowSizeChange={this.handlePageSizeChange}
        className='file-dialog-pager'
      />
    )
  }

  render () {
    const { opts } = this.props
    const { loading } = this.state
    const props = {
      maskClosable: false,
      open: true,
      width: '80%',
      okText: s('submit'),
      title: opts.title,
      footer: this.renderFooter(),
      onOk: this.handleSubmit,
      onCancel: this.handleClose
    }
    return (
      <ConfigProvider theme={window.store.uiThemeConfig}>
        <Modal {...props}>
          <Spin spinning={loading}>
            {this.renderHeader()}
            {this.renderList()}
          </Spin>
        </Modal>
      </ConfigProvider>
    )
  }
}
