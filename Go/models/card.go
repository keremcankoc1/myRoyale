package models

import "sync"

type CardIconUrls struct {
	Medium          string `json:"medium"`
	EvolutionMedium string `json:"evolutionMedium"`
	HeroMedium      string `json:"heroMedium"`
}

// cardIconCache: Supercell API'den gelen resmi kart, evrim ve kahraman görsellerini hafızada tutar.
var cardIconCache = make(map[string]CardIconUrls)
var cardIDCache = make(map[string]int)
var Mutex sync.RWMutex

type Card struct {
	Id                int          `json:"id"`
	Name              string       `json:"name"`
	Level             int          `json:"level"`
	MaxLevel          int          `json:"maxLevel"`
	ElixirCost        int          `json:"elixirCost"`
	Rarity            string       `json:"rarity"`
	EvolutionLevel    int          `json:"evolutionLevel"`    // Oyuncuda açık mı (1: Evo, 2: Hero/Special)
	MaxEvolutionLevel int          `json:"maxEvolutionLevel"` // Bu kartın evrimi oyunda var mı
	Count             int          `json:"count"`             // Oyuncunun elinde biriken kart adedi
	IsInDeck          bool         `json:"isInDeck"`
	CardType          string       `json:"card_type"`
	Role              string       `json:"role"`
	IsFlying          bool         `json:"is_flying"`
	TargetsAir        bool         `json:"targets_air"`
	TargetsOnlyBuilds bool         `json:"targets_only_builds"`
	IsSplash          bool         `json:"is_splash"`
	CardScore         int          `json:"CardScore"`
	IconUrls          CardIconUrls `json:"iconUrls"`
	IsSplit           bool         `json:"is_split"`
}

func (c Card) ActualLevel() int {
	if c.MaxLevel == 0 {
		return c.Level // eğer dbden gelmişse
	}
	return c.Level + (16 - c.MaxLevel)
}

func SetCardIcon(name string, icons CardIconUrls) {
	Mutex.Lock()
	defer Mutex.Unlock()
	cardIconCache[name] = icons
}

func GetCardIcon(name string) (CardIconUrls, bool) {
	Mutex.RLock()
	defer Mutex.RUnlock()

	icon, ok := cardIconCache[name]
	return icon, ok
}

func SetCardID(name string, id int) {
	Mutex.Lock()
	defer Mutex.Unlock()
	cardIDCache[name] = id
}

func GetCardID(name string) (int, bool) {
	Mutex.RLock()
	defer Mutex.RUnlock()

	id, ok := cardIDCache[name]
	return id, ok
}

func IsCardCacheEmpty() bool {
	Mutex.RLock()
	defer Mutex.RUnlock()

	if len(cardIconCache) == 0 {
		return true
	} else {
		return false
	}
}
