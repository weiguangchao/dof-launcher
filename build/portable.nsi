Unicode true
CRCCheck off
SetCompressor zlib
SetDatablockOptimize off
WindowIcon Off
AutoCloseWindow True
SilentInstall silent
RequestExecutionLevel user
Name "${PRODUCT_NAME}"
Icon "${APP_ICON}"
OutFile "${OUT_FILE}"

LoadLanguageFile "${NSISDIR}\Contrib\Language files\English.nlf"

!include "x64.nsh"
!include "LogicLib.nsh"
!include "FileFunc.nsh"

!insertmacro GetParameters

VIProductVersion "${PRODUCT_VERSION_WIN}"
VIAddVersionKey "ProductName" "${PRODUCT_NAME}"
VIAddVersionKey "ProductVersion" "${VERSION}"
VIAddVersionKey "FileDescription" "${APP_DESCRIPTION}"
VIAddVersionKey "FileVersion" "${VERSION}"
VIAddVersionKey "LegalCopyright" "${LEGAL_COPYRIGHT}"

Section
  ${IfNot} ${RunningX64}
  ${AndIfNot} ${IsNativeARM64}
    MessageBox MB_OK|MB_ICONEXCLAMATION "此程序需要 64 位 Windows 系统。"
    Quit
  ${EndIf}

  StrCpy $INSTDIR "$LOCALAPPDATA\${PRODUCT_NAME}\runtime\${BUILD_HASH}"
  StrCpy $R3 "$INSTDIR"
  StrCpy $4 -1
  StrCpy $R1 ""

  ${If} ${FileExists} "$INSTDIR\.ready"
  ${AndIf} ${FileExists} "$INSTDIR\${APP_EXECUTABLE_FILENAME}"
    Goto Launch
  ${EndIf}

  CreateDirectory "$LOCALAPPDATA\${PRODUCT_NAME}\runtime"
  StrCpy $6 0

AcquireLock:
  System::Call 'kernel32::CreateFile(t "$LOCALAPPDATA\${PRODUCT_NAME}\runtime\.lock-${BUILD_HASH}", i 0x40000000, i 0, p 0, i 4, i 0x80, p 0) p .r4 ?e'
  Pop $5
  ${If} $4 == -1
  ${OrIf} $4 == 0
    StrCpy $4 -1
    ${If} $5 == 32
    ${OrIf} $5 == 33
      IntOp $6 $6 + 1
      ${If} $6 >= 1200
        Goto ExtractFailed
      ${EndIf}
      Sleep 50
      Goto AcquireLock
    ${EndIf}
    Goto ExtractFailed
  ${EndIf}

  ${If} ${FileExists} "$INSTDIR\.ready"
  ${AndIf} ${FileExists} "$INSTDIR\${APP_EXECUTABLE_FILENAME}"
    Goto ReleaseAndLaunch
  ${EndIf}

  System::Call 'kernel32::GetCurrentProcessId() i .r0'
  StrCpy $R1 "$LOCALAPPDATA\${PRODUCT_NAME}\runtime\.stage-${BUILD_HASH}-$0"
  RMDir /r "$R1"
  CreateDirectory "$R1"
  SetOutPath "$R1"

  ClearErrors
  File /r "${APP_DIR_64_GLOB}"
  IfErrors ExtractFailed
  IfFileExists "$R1\${APP_EXECUTABLE_FILENAME}" 0 ExtractFailed

  ClearErrors
  FileOpen $R2 "$R1\.ready" w
  IfErrors ExtractFailed
  FileWrite $R2 "${BUILD_HASH}"
  FileClose $R2
  IfErrors ExtractFailed

  SetOutPath "$LOCALAPPDATA\${PRODUCT_NAME}\runtime"
  RMDir /r "$INSTDIR"
  Rename "$R1" "$INSTDIR"
  ${If} ${FileExists} "$INSTDIR\.ready"
  ${AndIf} ${FileExists} "$INSTDIR\${APP_EXECUTABLE_FILENAME}"
    Goto ReleaseAndLaunch
  ${EndIf}

  ${If} ${FileExists} "$R1\.ready"
  ${AndIf} ${FileExists} "$R1\${APP_EXECUTABLE_FILENAME}"
    StrCpy $R3 "$R1"
    Goto ReleaseAndLaunch
  ${EndIf}

ExtractFailed:
  ${If} $R1 != ""
    RMDir /r "$R1"
  ${EndIf}
  ${If} $4 != -1
    System::Call 'kernel32::CloseHandle(p r4)'
    StrCpy $4 -1
  ${EndIf}
  MessageBox MB_OK|MB_ICONSTOP "启动失败：无法解压程序文件，请检查磁盘空间或权限。"
  Quit

ReleaseAndLaunch:
  ${If} $4 != -1
    System::Call 'kernel32::CloseHandle(p r4)'
    StrCpy $4 -1
  ${EndIf}

Launch:
  System::Call 'Kernel32::SetEnvironmentVariable(t, t) i ("PORTABLE_EXECUTABLE_DIR", "$EXEDIR").r0'
  System::Call 'Kernel32::SetEnvironmentVariable(t, t) i ("PORTABLE_EXECUTABLE_FILE", "$EXEPATH").r0'
  System::Call 'Kernel32::SetEnvironmentVariable(t, t) i ("PORTABLE_EXECUTABLE_APP_FILENAME", "${PRODUCT_NAME}").r0'
  ${GetParameters} $R0
  SetOutPath "$EXEDIR"
  ClearErrors
  Exec '"$R3\${APP_EXECUTABLE_FILENAME}" $R0'
  IfErrors 0 Done
  MessageBox MB_OK|MB_ICONSTOP "启动失败：无法运行程序，请检查安全软件拦截或文件权限。"
  Quit

Done:
SectionEnd
