$FH = if ($env:FACELESS_HOME) { $env:FACELESS_HOME } else { "$HOME\.faceless-shorts" }
$venvPy = "$FH\venv\Scripts\python.exe"

if (Test-Path $venvPy) {
    & $venvPy $args
} else {
    & python $args
}
