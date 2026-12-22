// The simulated shell has no binary transfer peer. Keep the terminal's
// client hooks without attaching three protocol parsers to every keystroke.
class TransferClient {
  init () {}
  initiateSend () { this.unavailable() }
  initiateReceive () { this.unavailable() }
  unavailable () {
    window.store.onError(new Error('This transfer protocol is unavailable in the web demo.'))
  }
}

export {
  TransferClient as XmodemClient,
  TransferClient as ZmodemClient,
  TransferClient as TrzszClient
}
