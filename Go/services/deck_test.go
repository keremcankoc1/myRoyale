package services

import (
	"myRoyale/models"
	"testing"
)

func TestCalculateCardScore(t *testing.T) {
	var normalCard models.Card
	normalCard.Level = 14
	normalCard.EvolutionLevel = 0
	normalCard.IsInDeck = false

	var evoCard models.Card
	evoCard.Level = 15
	evoCard.EvolutionLevel = 1
	evoCard.IsInDeck = false

	var activeCard models.Card
	activeCard.Level = 15
	activeCard.EvolutionLevel = 0
	activeCard.IsInDeck = true

	var evoHeroCard models.Card
	evoHeroCard.Level = 16
	evoHeroCard.EvolutionLevel = 3
	evoHeroCard.IsInDeck = true

	var cards []models.Card
	cards = append(cards, normalCard, evoCard, activeCard, evoHeroCard)

	result := CalculateCardScore(cards)

	if result[0].CardScore != 140 {
		t.Errorf("normalCard has a fault, expected: %d, observed: %d", 140, normalCard.CardScore)
	}
	if result[1].CardScore != 165 {
		t.Errorf("evoCard has a fault, expected: %d, observed: %d", 165, normalCard.CardScore)
	}
	if result[2].CardScore != 155 {
		t.Errorf("activeCard has a fault, expected: %d, observed: %d", 155, normalCard.CardScore)
	}
	if result[3].CardScore != 180 {
		t.Errorf("evoHeroCard has a fault, expected: %d, observed: %d", 180, normalCard.CardScore)
	}
}

func TestFinalizeDeck(t *testing.T) {
	var deck models.Deck
	var cards []models.Card

	var valkyrie models.Card
	valkyrie.Name = "valkyrie"
	valkyrie.Level = 15
	valkyrie.EvolutionLevel = 3
	valkyrie.ElixirCost = 4

	var cannon models.Card
	cannon.Name = "cannon"
	cannon.Level = 16
	cannon.EvolutionLevel = 1
	cannon.ElixirCost = 3

	var archers models.Card
	archers.Name = "archers"
	archers.Level = 16
	archers.EvolutionLevel = 1
	archers.ElixirCost = 3

	var prince models.Card
	prince.Name = "prince"
	prince.Level = 15
	prince.EvolutionLevel = 0
	prince.ElixirCost = 5

	var bats models.Card
	bats.Name = "bats"
	bats.Level = 16
	bats.EvolutionLevel = 0
	bats.ElixirCost = 2

	var earthquake models.Card
	earthquake.Name = "earthquake"
	earthquake.Level = 16
	earthquake.EvolutionLevel = 0
	earthquake.ElixirCost = 3

	var wallBreakers models.Card
	wallBreakers.Name = "wallBreakers"
	wallBreakers.Level = 16
	wallBreakers.EvolutionLevel = 0
	wallBreakers.ElixirCost = 2

	var log models.Card
	log.Name = "log"
	log.Level = 16
	log.EvolutionLevel = 0
	log.ElixirCost = 2

	cards = append(cards, valkyrie, cannon, archers, prince, bats, earthquake, wallBreakers, log)
	cards = CalculateCardScore(cards)
	deck.Cards = cards

	result := FinalizeDeck(deck)

	if len(result.Cards) != 8 {
		t.Errorf("result.Cards has a fault, expected: %d, observed: %d", 8, len(result.Cards))
	}
	if result.Cards[0].EvolutionLevel != 1 {
		t.Errorf("result.Cards has a fault, expected: %d, observed: %d", 1, result.Cards[0].EvolutionLevel)
	}
	if result.Cards[1].Name != "valkyrie" {
		t.Errorf("result.Cards has a fault, expected: %s, observed: %s", "valkyrie", result.Cards[1].Name)
	}
	if result.Cards[2].EvolutionLevel != 1 {
		t.Errorf("result.Cards has a fault, expected: %d, observed: %d", 1, result.Cards[2].EvolutionLevel)
	}

}

func TestGenerateAllDecks(t *testing.T) {
	cards := []models.Card{
		// win_condition (Cycle, Control, Beatdown, Siege, Split-Lane)
		{Name: "Hog Rider", Role: "win_condition", Level: 15, ElixirCost: 4},
		{Name: "Royal Giant", Role: "win_condition", Level: 16, ElixirCost: 6, EvolutionLevel: 1},
		{Name: "Golem", Role: "win_condition", Level: 14, ElixirCost: 8},
		{Name: "X-Bow", Role: "win_condition", Level: 15, ElixirCost: 6},
		{Name: "Mortar", Role: "win_condition", Level: 14, ElixirCost: 4},
		// semi_win_con (Bait, Bridge Spam, Split-Lane)
		{Name: "Goblin Barrel", Role: "semi_win_con", Level: 15, ElixirCost: 3},
		{Name: "Wall Breakers", Role: "semi_win_con", Level: 16, ElixirCost: 2, EvolutionLevel: 1},
		{Name: "Battle Ram", Role: "semi_win_con", Level: 15, ElixirCost: 4},
		// heavy_tank
		{Name: "P.E.K.K.A", Role: "heavy_tank", Level: 16, ElixirCost: 7, EvolutionLevel: 1},
		{Name: "Mega Knight", Role: "heavy_tank", Level: 15, ElixirCost: 7},
		// mini_tank
		{Name: "Knight", Role: "mini_tank", Level: 16, ElixirCost: 3, EvolutionLevel: 3, IsInDeck: true},
		{Name: "Valkyrie", Role: "mini_tank", Level: 15, ElixirCost: 4, EvolutionLevel: 3},
		// air_defense (hem <=3 hem <=5 iksir)
		{Name: "Archers", Role: "air_defense", Level: 16, ElixirCost: 3, EvolutionLevel: 1},
		{Name: "Firecracker", Role: "air_defense", Level: 15, ElixirCost: 3, EvolutionLevel: 1},
		{Name: "Magic Archer", Role: "air_defense", Level: 16, ElixirCost: 4, EvolutionLevel: 2},
		// building
		{Name: "Cannon", Role: "building", Level: 16, ElixirCost: 3, EvolutionLevel: 1, IsInDeck: true},
		{Name: "Tesla", Role: "building", Level: 15, ElixirCost: 4},
		// tank_killer
		{Name: "Mini P.E.K.K.A", Role: "tank_killer", Level: 15, ElixirCost: 4, EvolutionLevel: 2},
		{Name: "Inferno Dragon", Role: "tank_killer", Level: 15, ElixirCost: 4},
		// support
		{Name: "Bomber", Role: "support", Level: 14, ElixirCost: 2, EvolutionLevel: 1},
		{Name: "Baby Dragon", Role: "support", Level: 15, ElixirCost: 4},
		// swarm
		{Name: "Goblins", Role: "swarm", Level: 15, ElixirCost: 2},
		{Name: "Skeleton Army", Role: "swarm", Level: 15, ElixirCost: 3},
		// cycle
		{Name: "Ice Spirit", Role: "cycle", Level: 15, ElixirCost: 1},
		{Name: "Skeletons", Role: "cycle", Level: 15, ElixirCost: 1, EvolutionLevel: 1},
		// small_spell
		{Name: "Barbarian Barrel", Role: "small_spell", Level: 16, ElixirCost: 2, EvolutionLevel: 2, IsInDeck: true},
		{Name: "The Log", Role: "small_spell", Level: 15, ElixirCost: 2},
		// big_spell
		{Name: "Fireball", Role: "big_spell", Level: 16, ElixirCost: 4, IsInDeck: true},
		{Name: "Earthquake", Role: "big_spell", Level: 15, ElixirCost: 3},
		// utility_spell
		{Name: "Freeze", Role: "utility_spell", Level: 14, ElixirCost: 4},
		{Name: "Mirror", Role: "utility_spell", Level: 14, ElixirCost: 1},
	}

	var decks []models.Deck
	decks = GenerateAllDecks(cards)

	if len(decks) != 7 {
		t.Errorf("len(decks) has fault, expected: %d, observed: %d", 7, len(decks))
	}
	for i := 0; i < len(decks); i++ {
		if len(decks[i].Cards) != 8 {
			t.Errorf("len(decks[%d].Cards) has fault, expected: %d, observed: %d", i, 8, len(decks[i].Cards))
		}
	}

	for i := 0; i < len(decks); i++ {
		seen := make(map[string]bool)
		for j := 0; j < len(decks[i].Cards); j++ {
			if seen[decks[i].Cards[j].Name] == true {
				t.Errorf("seen[decks[%d].Cards[%d].Name] has fault, expected: %t observed: %t", i, j, false, true)
			}
			seen[decks[i].Cards[j].Name] = true

			if decks[i].Cards[j].Name == "" {
				t.Errorf("decks[%d].Cards[%d].Name has fault, expected != \"\", observed: %s", i, j, decks[i].Cards[j].Name)
			}
		}
	}

}
