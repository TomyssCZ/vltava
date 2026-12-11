// Proměnné pro hada a hru
let hadX: number[] = [2, 1]
let hadY: number[] = [2, 2]
let smerX = 1
let smerY = 0
let jablkoX = 4
let jablkoY = 2
let skore = 0
let rychlost = 450
let citlivostNaklonu = 50
let hraBezi = false
let hraSkoncila = false
let odpocetProbiha = false

// Proměnné pro bonusové jablko
let bonusAktivni = false
let bonusX = -1
let bonusY = -1
let bonusZbyvaCas = 0
let posledniCasKontroly = 0
let dalsiBonusZa = randint(3, 5)

// Funkce pro odpočet 3-2-1 (rychlejší varianta pro návrat z pauzy)
function uvodniOdpocet(rychly: boolean = false) {
    odpocetProbiha = true
    music.setVolume(140)
    let cekani = rychly ? 120 : 450
    let delkaTonu = rychly ? 50 : 100

    for (let cislo = 3; cislo >= 1; cislo--) {
        basic.showNumber(cislo)
        music.playTone(440, delkaTonu)
        basic.pause(cekani)
    }
    basic.clearScreen()
    music.playTone(880, rychly ? 80 : 150)
    posledniCasKontroly = input.runningTime()
    odpocetProbiha = false
    hraBezi = true
}

// Funkce pro vygenerování nového běžného jablka mimo tělo hada (a mimo bonus)
function noveJablko() {
    if (hadX.length >= 25) return

    let kolize = true
    while (kolize) {
        jablkoX = randint(0, 4)
        jablkoY = randint(0, 4)
        kolize = false
        for (let i = 0; i < hadX.length; i++) {
            if (hadX[i] == jablkoX && hadY[i] == jablkoY) {
                kolize = true
            }
        }
        if (bonusAktivni && jablkoX == bonusX && jablkoY == bonusY) {
            kolize = true
        }
    }
}

// Funkce pro vytvoření bonusového mizejícího jablka
function noveBonusJablko() {
    if (hadX.length >= 24) return

    let kolize = true
    while (kolize) {
        bonusX = randint(0, 4)
        bonusY = randint(0, 4)
        kolize = false
        for (let i = 0; i < hadX.length; i++) {
            if (hadX[i] == bonusX && hadY[i] == bonusY) {
                kolize = true
            }
        }
        if (bonusX == jablkoX && bonusY == jablkoY) {
            kolize = true
        }
    }
    bonusAktivni = true
    bonusZbyvaCas = 6000
}

// Spuštění normálního úvodního odpočtu hned po zapnutí / restartu
uvodniOdpocet(false)

// 1. SMYČKA: Původní jednoduchá hudba na pozadí
control.inBackground(function () {
    let melodie = [262, 330, 392, 330, 294, 349, 440, 349]
    let notaIndex = 0

    while (true) {
        if (hraBezi) {
            music.setVolume(80)
            music.playTone(melodie[notaIndex], 150)
            notaIndex = (notaIndex + 1) % melodie.length
            basic.pause(200)
        } else {
            if (hraSkoncila) {
                notaIndex = 0
            }
            basic.pause(200)
        }
    }
})

// 2. SMYČKA: Hlavní herní logika a vykreslování
basic.forever(function () {
    if (!hraBezi) return

    // Odečítání zbývajícího času bonusového jablka (běží jen když není pauza)
    let aktualniCas = input.runningTime()
    if (bonusAktivni) {
        bonusZbyvaCas -= (aktualniCas - posledniCasKontroly)
        if (bonusZbyvaCas <= 0) {
            bonusAktivni = false
            bonusX = -1
            bonusY = -1
        }
    }
    posledniCasKontroly = aktualniCas

    // Čtení náklonu z akcelerometru
    let naklonX = input.acceleration(Dimension.X)
    let naklonY = input.acceleration(Dimension.Y)

    // Změna směru podle většího náklonu (zabrání otočení o 180° do sebe)
    if (Math.abs(naklonX) > Math.abs(naklonY)) {
        if (naklonX > citlivostNaklonu && smerX != -1) {
            smerX = 1; smerY = 0
        } else if (naklonX < -citlivostNaklonu && smerX != 1) {
            smerX = -1; smerY = 0
        }
    } else {
        if (naklonY > citlivostNaklonu && smerY != -1) {
            smerX = 0; smerY = 1
        } else if (naklonY < -citlivostNaklonu && smerY != 1) {
            smerX = 0; smerY = -1
        }
    }

    // Výpočet nové pozice hlavy hada s průchodem přes okraje (0 až 4)
    let novaHlavaX = (hadX[0] + smerX + 5) % 5
    let novaHlavaY = (hadY[0] + smerY + 5) % 5

    // Kontrola nárazu pouze do vlastního těla
    for (let i = 0; i < hadX.length; i++) {
        if (hadX[i] == novaHlavaX && hadY[i] == novaHlavaY) {
            konecHry()
            return
        }
    }

    // Posun hada (přidání nové hlavy)
    hadX.unshift(novaHlavaX)
    hadY.unshift(novaHlavaY)

    // Kontrola snězení bonusového jablíčka (+3 body, had neroste)
    if (bonusAktivni && novaHlavaX == bonusX && novaHlavaY == bonusY) {
        skore += 3
        bonusAktivni = false
        bonusX = -1
        bonusY = -1

        music.setVolume(255)
        music.playTone(1319, 60)
        music.playTone(1568, 60)
        music.playTone(2093, 120)
        music.setVolume(80)

        hadX.pop()
        hadY.pop()
    }
    // Kontrola snězení běžného jablíčka (+1 bod, had vyroste)
    else if (novaHlavaX == jablkoX && novaHlavaY == jablkoY) {
        skore += 1

        if (hadX.length == 25) {
            vyhraHry()
            return
        }

        music.setVolume(255)
        music.playTone(988, 60)
        music.playTone(1319, 100)
        music.setVolume(80)

        if (rychlost > 180) {
            rychlost -= 20
        }

        dalsiBonusZa -= 1
        if (dalsiBonusZa <= 0 && !bonusAktivni) {
            noveBonusJablko()
            dalsiBonusZa = randint(4, 6)
        }

        noveJablko()
    } else {
        hadX.pop()
        hadY.pop()
    }

    // Vykreslení na 5x5 displej
    basic.clearScreen()

    // Vykreslení hada s postupným slábnutím od hlavy k ocasu (255 -> 65)
    for (let i = 0; i < hadX.length; i++) {
        let jas = 255
        if (hadX.length > 1) {
            jas = Math.round(255 - (i * (190 / (hadX.length - 1))))
        }
        led.plotBrightness(hadX[i], hadY[i], jas)
    }

    // Běžné jablko (jas 12)
    led.plotBrightness(jablkoX, jablkoY, 12)

    // Bonusové jablko (jas 45 nebo 8)
    if (bonusAktivni) {
        let blikJas = (Math.floor(input.runningTime() / 150) % 2 == 0) ? 45 : 8
        led.plotBrightness(bonusX, bonusY, blikJas)
    }

    basic.pause(rychlost)
})

// Funkce pro vítězství (plný displej)
function vyhraHry() {
    hraBezi = false
    hraSkoncila = true
    basic.showLeds(`
        # # # # #
        # # # # #
        # # # # #
        # # # # #
        # # # # #
    `)
    music.setVolume(220)
    music.startMelody(music.builtInMelody(Melodies.PowerUp), MelodyOptions.Once)
    basic.pause(800)
    basic.showIcon(IconNames.Happy)
    basic.pause(600)
    basic.showString("VYHRA! SKORE:" + skore)
}

// Funkce pro konec hry (prohra)
function konecHry() {
    hraBezi = false
    hraSkoncila = true
    music.setVolume(200)
    music.startMelody(music.builtInMelody(Melodies.Wawawawaa), MelodyOptions.Once)
    basic.showIcon(IconNames.Skull)
    basic.pause(500)
    basic.showString("SKORE:" + skore)
}

// Tlačítko A: Restart hry po skončení (výhře i prohře)
input.onButtonPressed(Button.A, function () {
    if (hraSkoncila) control.reset()
})

// Tlačítko B: Pauza / rychlé pokračování během hry, nebo restart po skončení
input.onButtonPressed(Button.B, function () {
    if (odpocetProbiha) return

    if (hraSkoncila) {
        control.reset()
    } else if (hraBezi) {
        hraBezi = false
        basic.showLeds(`
            . # . # .
            . # . # .
            . # . # .
            . # . # .
            . # . # .
        `)
    } else {
        // Rychlý návratový odpočet z pauzy
        uvodniOdpocet(true)
    }
})