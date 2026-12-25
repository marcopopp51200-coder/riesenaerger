Unicode true
!ifndef VER
 !define VER "1.0.0"
!endif
!include "MUI2.nsh"
Name "Riesenärger"
OutFile "Riesenaerger-Setup.exe"
SetCompressor /SOLID lzma
SetCompressorDictSize 64
RequestExecutionLevel user
InstallDir "$LOCALAPPDATA\Programs\Riesenaerger"
InstallDirRegKey HKCU "Software\Riesenaerger" "Ort"
!define MUI_ICON "../riese.ico"
!define MUI_UNICON "../riese.ico"
!define MUI_WELCOMEPAGE_TITLE "Riesenärger installieren"
!define MUI_WELCOMEPAGE_TEXT "Gleich geht es los. Das Spiel wird nur für dich eingerichtet und braucht etwa 320 MB Platz.$\r$\n$\r$\nKlick auf Installieren."
!define MUI_FINISHPAGE_RUN "$INSTDIR\Riesenaerger.exe"
!define MUI_FINISHPAGE_RUN_TEXT "Riesenärger jetzt starten"
!insertmacro MUI_PAGE_WELCOME
!insertmacro MUI_PAGE_INSTFILES
!insertmacro MUI_PAGE_FINISH
!insertmacro MUI_UNPAGE_CONFIRM
!insertmacro MUI_UNPAGE_INSTFILES
!insertmacro MUI_LANGUAGE "German"
VIProductVersion "${VER}.0"
VIAddVersionKey /LANG=1031 "ProductName" "Riesenärger"
VIAddVersionKey /LANG=1031 "FileDescription" "Riesenärger Setup"
VIAddVersionKey /LANG=1031 "FileVersion" "${VER}.0"
VIAddVersionKey /LANG=1031 "LegalCopyright" ""
Section
 SetOutPath "$INSTDIR"
 RMDir /r "$INSTDIR\resources"
 File /r "win\Riesenaerger\*.*"
 WriteUninstaller "$INSTDIR\Deinstallieren.exe"
 WriteRegStr HKCU "Software\Riesenaerger" "Ort" "$INSTDIR"
 CreateShortcut "$DESKTOP\Riesenärger.lnk" "$INSTDIR\Riesenaerger.exe"
 CreateShortcut "$SMPROGRAMS\Riesenärger.lnk" "$INSTDIR\Riesenaerger.exe"
 !define U "Software\Microsoft\Windows\CurrentVersion\Uninstall\Riesenaerger"
 WriteRegStr HKCU "${U}" "DisplayName" "Riesenärger"
 WriteRegStr HKCU "${U}" "DisplayIcon" "$INSTDIR\Riesenaerger.exe"
 WriteRegStr HKCU "${U}" "DisplayVersion" "${VER}"
 WriteRegStr HKCU "${U}" "UninstallString" '"$INSTDIR\Deinstallieren.exe"'
 WriteRegDWORD HKCU "${U}" "NoModify" 1
 WriteRegDWORD HKCU "${U}" "NoRepair" 1
SectionEnd
Section "Uninstall"
 Delete "$DESKTOP\Riesenärger.lnk"
 Delete "$SMPROGRAMS\Riesenärger.lnk"
 RMDir /r "$INSTDIR\resources"
 RMDir /r "$INSTDIR\locales"
 Delete "$INSTDIR\*.*"
 RMDir "$INSTDIR"
 DeleteRegKey HKCU "${U}"
 DeleteRegKey HKCU "Software\Riesenaerger"
SectionEnd
