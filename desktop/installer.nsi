; Installs Orbit for the current user only, so it needs no administrator password.
Unicode true
SetCompressor /SOLID lzma
!include "MUI2.nsh"
Name "Orbit Simulator"
OutFile "${OUT}"
InstallDir "$LOCALAPPDATA\Programs\Orbit"
RequestExecutionLevel user
!define KEY "Software\Microsoft\Windows\CurrentVersion\Uninstall\OrbitSimulator"
!define MUI_ICON "icon.ico"
!define MUI_UNICON "icon.ico"
!define MUI_FINISHPAGE_RUN "$INSTDIR\Orbit.exe"
!define MUI_FINISHPAGE_RUN_TEXT "Open Orbit"
!insertmacro MUI_PAGE_INSTFILES
!insertmacro MUI_PAGE_FINISH
!insertmacro MUI_UNPAGE_CONFIRM
!insertmacro MUI_UNPAGE_INSTFILES
!insertmacro MUI_LANGUAGE "English"

Section
  nsExec::Exec 'taskkill /IM Orbit.exe /F'
  Pop $0
  Sleep 500
  SetOutPath "$INSTDIR"
  File /r "${SRC}/*"
  WriteUninstaller "$INSTDIR\Uninstall.exe"
  CreateShortcut "$DESKTOP\Orbit.lnk" "$INSTDIR\Orbit.exe"
  CreateShortcut "$SMPROGRAMS\Orbit.lnk" "$INSTDIR\Orbit.exe"
  WriteRegStr HKCU "${KEY}" "DisplayName" "Orbit Simulator"
  WriteRegStr HKCU "${KEY}" "DisplayVersion" "${VERSION}"
  WriteRegStr HKCU "${KEY}" "Publisher" "Orbit"
  WriteRegStr HKCU "${KEY}" "DisplayIcon" "$INSTDIR\Orbit.exe"
  WriteRegStr HKCU "${KEY}" "UninstallString" '"$INSTDIR\Uninstall.exe"'
SectionEnd

; Removes the program. The saved wallet stays in %APPDATA%\Orbit in case Orbit is installed again.
Section "Uninstall"
  IfFileExists "$INSTDIR\Orbit.exe" +2
    Abort
  nsExec::Exec 'taskkill /IM Orbit.exe /F'
  Pop $0
  Sleep 500
  SetOutPath "$TEMP"
  RMDir /r "$INSTDIR"
  Delete "$DESKTOP\Orbit.lnk"
  Delete "$SMPROGRAMS\Orbit.lnk"
  DeleteRegKey HKCU "${KEY}"
SectionEnd
