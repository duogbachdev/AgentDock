!macro customInstall
  FileOpen $0 "$INSTDIR\resources\agentdock-nsis.txt" w
  FileWrite $0 "local.agentdock.terminal"
  FileClose $0
!macroend
!macro customUnInstall
  Delete "$INSTDIR\resources\agentdock-nsis.txt"
!macroend
