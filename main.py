# Vltava (Bedřich Smetana) pro MakeCode micro:bit
# Vlož do záložky JavaScript
# Tóny v Hz
# Hlavní téma Vltavy v e moll   ## tempo radek 40
# E Fis G A H H | C C | H | A A | G | Fis Fis | E
moll = [330,
    370,
    392,
    440,
    494,
    494,
    523,
    523,
    494,
    440,
    440,
    392,
    370,
    370,
    330]
# Stejné téma v E dur (slavný konec u Vyšehradu)
dur = [330,
    370,
    415,
    440,
    494,
    494,
    554,
    554,
    494,
    440,
    440,
    415,
    370,
    370,
    330]
# Délky not v osminách (takt 6/8, proto to tak houpe)
delky = [2, 1, 2, 1, 3, 3, 3, 3, 6, 3, 3, 6, 3, 3, 6]
# Délka jedné osminy v milisekundách
DOBA = 130  #230 ##############################################
hraje = False
def pramen(krok: number):
    basic.clear_screen()
    led.plot_brightness(1, krok % 5, 255)
    led.plot_brightness(3, (krok + 2) % 5, 255)
def reka(posun: number, most: bool):
    for x in range(5):
        # Horní část je prázdná nebo most
        for y in range(3):
            led.plot_brightness(x, y, 0)
        # Vlny
        if (x + 300 - posun) % 3 == 0:
            led.plot_brightness(x, 3, 255)
        else:
            led.plot_brightness(x, 3, 40)
        if (x + 301 - posun) % 3 == 0:
            led.plot_brightness(x, 4, 255)
        else:
            led.plot_brightness(x, 4, 20)
        # Karlův most
        if most:
            led.plot_brightness(x, 0, 180)
            if x % 2 == 0:
                led.plot_brightness(x, 1, 180)
                led.plot_brightness(x, 2, 180)
                led.plot_brightness(x, 3, 120)
def zahraj(melodie: List[number], most2: bool):
    for i in range(len(melodie)):
        reka(i, most2)
        # Malá mezera, aby byly slyšet dvě stejné noty za sebou
        music.play_tone(melodie[i], delky[i] * DOBA - 30)
        basic.pause(30)
def prehraj():
    global hraje
    if hraje:
        return
    hraje = True
    basic.show_string("V", 90)
    for k in range(15):
        pramen(k)
        basic.pause(120)
    zahraj(moll, False)
    zahraj(moll, False)
    zahraj(dur, True)
    basic.show_string("P", 90)
    basic.show_icon(IconNames.HEART)
    basic.pause(1500)
    basic.clear_screen()
    hraje = False
# Tlačítko A pustí písničku znova

def on_button_pressed_a():
    prehraj()
input.on_button_pressed(Button.A, on_button_pressed_a)

prehraj()