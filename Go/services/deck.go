package services

import (
	"myRoyale/models"
	"slices"
)

func CalculateCardScore(cards []models.Card) []models.Card {
	var score int
	for i := range cards {
		score += cards[i].Level * 10
		if cards[i].EvolutionLevel > 0 {
			score += 15
		}
		if cards[i].IsInDeck {
			score += 5
		}
		cards[i].CardScore = score
		score = 0
	}
	return cards
}

func SelectCard(currentCard models.Card, comparedCard models.Card) models.Card {
	if currentCard.Role == "" {
		currentCard = comparedCard
	} else {
		if currentCard.CardScore < comparedCard.CardScore {
			currentCard = comparedCard
		} else if currentCard.CardScore == comparedCard.CardScore {
			if currentCard.IsInDeck == false && comparedCard.IsInDeck == true {
				currentCard = comparedCard
			} else if currentCard.IsInDeck == comparedCard.IsInDeck {
				if comparedCard.ElixirCost < currentCard.ElixirCost {
					currentCard = comparedCard
				}
			}
		}
	}
	return currentCard
}

func SelectEvoAndChamps(first3slot []models.Card, currentCard models.Card, champCount int, evoCount int) ([]models.Card, int, int) {
	var reviewCard models.Card // Bu kart, eğer 3 slot da dolu ise elimizde kalmış olan ilk evo
	var reviewIndex int
	if currentCard.EvolutionLevel == 1 {
		if len(first3slot) < 3 && evoCount < 2 {
			first3slot = append(first3slot, currentCard)
			evoCount++
		} else {
			for j := 0; j < len(first3slot); j++ {
				if first3slot[j].EvolutionLevel == 1 {
					reviewCard = first3slot[j]
					reviewIndex = j
					break
				}
			}

			if reviewCard == (models.Card{}) { // Eğer 3 slot da doluysa ve hiç evrim kullanılmamışsa ilk slottaki en değersiz kartı (yani kahraman/şampiyonu sileriz)
				first3slot = slices.Delete(first3slot, 0, 1)
				first3slot = append(first3slot, currentCard)
			} else {
				winner := SelectCard(reviewCard, currentCard)
				if winner.Name == currentCard.Name {
					first3slot = slices.Delete(first3slot, reviewIndex, reviewIndex+1)
					first3slot = append(first3slot, currentCard)
				}
			}
		}
	} else if currentCard.EvolutionLevel == 2 || currentCard.Rarity == "champion" {
		if len(first3slot) < 3 && champCount < 2 {
			first3slot = append(first3slot, currentCard)
			champCount++
		} else {
			for j := 0; j < len(first3slot); j++ {
				if first3slot[j].EvolutionLevel == 2 || first3slot[j].Rarity == "champion" {
					reviewCard = first3slot[j]
					reviewIndex = j
					break
				}
			}

			if reviewCard == (models.Card{}) { // Eğer 3 slot da doluysa ve hiç evrim kullanılmamışsa ilk slottaki en değersiz kartı (yani kahraman/şampiyonu sileriz)
				first3slot = slices.Delete(first3slot, 0, 1)
				first3slot = append(first3slot, currentCard)
			} else {
				winner := SelectCard(reviewCard, currentCard)
				if winner.Name == currentCard.Name {
					first3slot = slices.Delete(first3slot, reviewIndex, reviewIndex+1)
					first3slot = append(first3slot, currentCard)
				}
			}
		}
	} else if currentCard.EvolutionLevel == 3 {
		if len(first3slot) < 3 {
			if champCount < 2 {
				first3slot = append(first3slot, currentCard)
				champCount++
			} else if evoCount < 2 {
				first3slot = append(first3slot, currentCard)
				evoCount++
			}
		} else {
			reviewCard = first3slot[0]
			winner := SelectCard(reviewCard, currentCard)
			if winner.Name == currentCard.Name {
				first3slot = slices.Delete(first3slot, 0, 1)
				first3slot = append(first3slot, currentCard)
			}
		}
	}
	return first3slot, champCount, evoCount
}

func SortCardsByScore(cards []models.Card) []models.Card {
	allCards := CalculateCardScore(cards)
	for i := 0; i < len(allCards); i++ {
		for j := i + 1; j < len(allCards); j++ {
			if allCards[i].CardScore >= allCards[j].CardScore {
				temp := allCards[i]
				allCards[i] = allCards[j]
				allCards[j] = temp
			}
		}
	}
	return allCards
}

func FinalizeDeck(deck models.Deck) models.Deck {
	var champCount int
	var evoCount int
	var first3slot []models.Card

	for _, card := range deck.Cards {
		first3slot, champCount, evoCount = SelectEvoAndChamps(first3slot, card, champCount, evoCount)
	}

	first3Deck := models.Deck{Cards: first3slot}
	var others []models.Card
	for _, card := range deck.Cards {
		if !first3Deck.HasCard(card.Name) {
			others = append(others, card)
		}
	}

	var slot0, slot1, slot2 models.Card
	var remaining []models.Card
	for _, card := range first3slot {
		if slot0.Name == "" && (card.EvolutionLevel == 1) {
			slot0 = card
		} else if slot1.Name == "" && (card.EvolutionLevel == 2 || card.Rarity == "champion") {
			slot1 = card
		} else {
			remaining = append(remaining, card)
		}
	}

	for _, card := range remaining {
		if slot0.Name == "" && (card.EvolutionLevel == 1 || card.EvolutionLevel == 3) {
			slot0 = card
		} else if slot1.Name == "" && (card.EvolutionLevel == 2 || card.Rarity == "champion" || card.EvolutionLevel == 3) {
			slot1 = card
		} else if slot2.Name == "" {
			slot2 = card
		} else {
			others = append(others, card)
		}
	}

	if slot0.Name == "" && len(others) > 0 {
		slot0 = others[0]
		others = others[1:]
	}
	if slot1.Name == "" && len(others) > 0 {
		slot1 = others[0]
		others = others[1:]
	}
	if slot2.Name == "" && len(others) > 0 {
		slot2 = others[0]
		others = others[1:]
	}

	deck.Cards = append([]models.Card{slot0, slot1, slot2}, others...)
	deck.AvgElixir = deck.CalculateAvgElixir()
	deck.AvgLevel = deck.CalculateAvgLevel()
	return deck
}

func GroupCardsByRole(cards []models.Card) map[string][]models.Card {
	cards = SortCardsByScore(cards)
	grouped := make(map[string][]models.Card)

	for _, card := range cards {
		grouped[card.Role] = append(grouped[card.Role], card)
	}

	return grouped
}

func PickCard(grouped map[string][]models.Card, role string, minElixir int, maxElixir int, deck models.Deck) models.Card {
	cards := grouped[role]

	var bestCard models.Card
	for i := len(cards) - 1; i >= 0; i-- {
		if cards[i].ElixirCost >= minElixir && cards[i].ElixirCost <= maxElixir && !deck.HasCard(cards[i].Name) {
			bestCard = SelectCard(bestCard, cards[i])
		}
	}

	return bestCard
}

func PickSplitCard(grouped map[string][]models.Card, role string, minElixir int, maxElixir int, deck models.Deck, count int) (int, models.Card) {
	cards := grouped[role]
	var bestCard models.Card

	if count >= 3 {
		return count, PickCard(grouped, role, minElixir, maxElixir, deck)
	}

	for i := len(cards) - 1; i >= 0; i-- {
		if cards[i].ElixirCost >= minElixir && cards[i].ElixirCost <= maxElixir && !deck.HasCard(cards[i].Name) && cards[i].IsSplit {
			bestCard = SelectCard(bestCard, cards[i])
		}
	}
	if bestCard.Name == "" {
		return count, PickCard(grouped, role, minElixir, maxElixir, deck)
	}
	return count + 1, bestCard
}

func CreateControlDeck(grouped map[string][]models.Card) models.Deck {
	var deck models.Deck
	deck.DeckType = "Control"

	heavyTank := false
	deck.Cards = append(deck.Cards, PickCard(grouped, "win_condition", 0, 6, deck))
	if deck.Cards[0].ElixirCost >= 6 {
		deck.Cards = append(deck.Cards, PickCard(grouped, "mini_tank", 0, 5, deck))
	} else {
		deck.Cards = append(deck.Cards, PickCard(grouped, "heavy_tank", 5, 7, deck))
		heavyTank = true
	}
	deck.Cards = append(deck.Cards, SelectCard(PickCard(grouped, "building", 0, 5, deck), PickCard(grouped, "tank_killer", 0, 5, deck)))
	deck.Cards = append(deck.Cards, PickCard(grouped, "air_defense", 0, 5, deck))
	deck.Cards = append(deck.Cards, PickCard(grouped, "air_defense", 0, 3, deck))
	if heavyTank == true {
		deck.Cards = append(deck.Cards, PickCard(grouped, "cycle", 0, 2, deck))
	} else {
		deck.Cards = append(deck.Cards, SelectCard(PickCard(grouped, "cycle", 0, 2, deck), PickCard(grouped, "swarm", 0, 3, deck)))
	}
	deck.Cards = append(deck.Cards, PickCard(grouped, "small_spell", 0, 3, deck))
	deck.Cards = append(deck.Cards, PickCard(grouped, "big_spell", 0, 6, deck))

	return FinalizeDeck(deck)
}

func CreateCycleDeck(grouped map[string][]models.Card) models.Deck {
	var deck models.Deck
	deck.DeckType = "Cycle"

	deck.Cards = append(deck.Cards, PickCard(grouped, "win_condition", 0, 5, deck))
	deck.Cards = append(deck.Cards, PickCard(grouped, "building", 0, 5, deck))
	deck.Cards = append(deck.Cards, PickCard(grouped, "mini_tank", 0, 4, deck))
	deck.Cards = append(deck.Cards, PickCard(grouped, "air_defense", 0, 4, deck))
	deck.Cards = append(deck.Cards, PickCard(grouped, "cycle", 0, 2, deck))
	deck.Cards = append(deck.Cards, PickCard(grouped, "cycle", 0, 2, deck))
	deck.Cards = append(deck.Cards, PickCard(grouped, "small_spell", 0, 3, deck))
	deck.Cards = append(deck.Cards, PickCard(grouped, "big_spell", 0, 6, deck))

	return FinalizeDeck(deck)
}

func CreateBeatdownDeck(grouped map[string][]models.Card) models.Deck {
	var deck models.Deck
	deck.DeckType = "Beatdown"

	deck.Cards = append(deck.Cards, PickCard(grouped, "win_condition", 5, 8, deck))
	deck.Cards = append(deck.Cards, PickCard(grouped, "support", 0, 6, deck))
	deck.Cards = append(deck.Cards, PickCard(grouped, "support", 0, 6, deck))
	deck.Cards = append(deck.Cards, PickCard(grouped, "air_defense", 0, 6, deck))
	deck.Cards = append(deck.Cards, PickCard(grouped, "tank_killer", 0, 6, deck))
	deck.Cards = append(deck.Cards, PickCard(grouped, "big_spell", 0, 6, deck))
	deck.Cards = append(deck.Cards, PickCard(grouped, "small_spell", 0, 3, deck))
	deck.Cards = append(deck.Cards, PickCard(grouped, "swarm", 0, 3, deck))

	return FinalizeDeck(deck)
}

func CreateBaitDeck(grouped map[string][]models.Card) models.Deck {
	var deck models.Deck
	deck.DeckType = "Bait"

	deck.Cards = append(deck.Cards, PickCard(grouped, "semi_win_con", 0, 4, deck))
	deck.Cards = append(deck.Cards, PickCard(grouped, "semi_win_con", 0, 4, deck))
	deck.Cards = append(deck.Cards, PickCard(grouped, "mini_tank", 0, 4, deck))
	deck.Cards = append(deck.Cards, PickCard(grouped, "air_defense", 0, 4, deck))
	deck.Cards = append(deck.Cards, PickCard(grouped, "building", 0, 5, deck))
	deck.Cards = append(deck.Cards, PickCard(grouped, "big_spell", 0, 6, deck))
	deck.Cards = append(deck.Cards, PickCard(grouped, "small_spell", 0, 3, deck))
	deck.Cards = append(deck.Cards, PickCard(grouped, "swarm", 0, 3, deck))

	return FinalizeDeck(deck)
}

func CreateBridgeSpamDeck(grouped map[string][]models.Card) models.Deck {
	var deck models.Deck
	deck.DeckType = "Bridge Spam"

	deck.Cards = append(deck.Cards, PickCard(grouped, "semi_win_con", 0, 4, deck))
	deck.Cards = append(deck.Cards, PickCard(grouped, "mini_tank", 0, 4, deck))
	deck.Cards = append(deck.Cards, PickCard(grouped, "mini_tank", 0, 4, deck))
	deck.Cards = append(deck.Cards, PickCard(grouped, "air_defense", 0, 5, deck))
	deck.Cards = append(deck.Cards, PickCard(grouped, "heavy_tank", 0, 7, deck))
	deck.Cards = append(deck.Cards, PickCard(grouped, "air_defense", 0, 5, deck))
	deck.Cards = append(deck.Cards, PickCard(grouped, "small_spell", 0, 3, deck))
	deck.Cards = append(deck.Cards, PickCard(grouped, "big_spell", 0, 6, deck))

	return FinalizeDeck(deck)
}

func CreateSiegeDeck(grouped map[string][]models.Card) models.Deck {
	var deck models.Deck
	deck.DeckType = "Siege"

	var siegeCard models.Card
	for _, card := range grouped["win_condition"] {
		if card.Name == "X-Bow" || card.Name == "Mortar" {
			siegeCard = SelectCard(siegeCard, card)
		}
	}
	if siegeCard.Name == "" {
		siegeCard = PickCard(grouped, "win_condition", 0, 10, deck)
	}
	deck.Cards = append(deck.Cards, siegeCard)
	deck.Cards = append(deck.Cards, PickCard(grouped, "building", 0, 4, deck))
	deck.Cards = append(deck.Cards, PickCard(grouped, "mini_tank", 0, 4, deck))
	deck.Cards = append(deck.Cards, PickCard(grouped, "air_defense", 0, 4, deck))
	deck.Cards = append(deck.Cards, PickCard(grouped, "cycle", 0, 2, deck))
	deck.Cards = append(deck.Cards, PickCard(grouped, "cycle", 0, 2, deck))
	deck.Cards = append(deck.Cards, PickCard(grouped, "small_spell", 0, 3, deck))
	deck.Cards = append(deck.Cards, PickCard(grouped, "big_spell", 0, 6, deck))

	return FinalizeDeck(deck)
}

func CreateSplitLaneDeck(grouped map[string][]models.Card) models.Deck {
	var deck models.Deck
	deck.DeckType = "Split-Lane"
	var count int
	var card models.Card
	count, card = PickSplitCard(grouped, "win_condition", 5, 9, deck, count)
	deck.Cards = append(deck.Cards, card)

	count, card = PickSplitCard(grouped, "heavy_tank", 5, 7, deck, count)
	deck.Cards = append(deck.Cards, card)

	count, card = PickSplitCard(grouped, "semi_win_con", 0, 4, deck, count)
	deck.Cards = append(deck.Cards, card)

	count, card = PickSplitCard(grouped, "semi_win_con", 0, 4, deck, count)
	deck.Cards = append(deck.Cards, card)

	count, card = PickSplitCard(grouped, "air_defense", 0, 5, deck, count)
	deck.Cards = append(deck.Cards, card)

	count, card = PickSplitCard(grouped, "air_defense", 0, 5, deck, count)
	deck.Cards = append(deck.Cards, card)

	count, card = PickSplitCard(grouped, "small_spell", 0, 3, deck, count)
	deck.Cards = append(deck.Cards, card)

	count, card = PickSplitCard(grouped, "big_spell", 0, 6, deck, count)
	deck.Cards = append(deck.Cards, card)

	return FinalizeDeck(deck)
}

func GenerateAllDecks(cards []models.Card) []models.Deck {
	grouped := GroupCardsByRole(cards)
	return []models.Deck{
		CreateControlDeck(grouped),
		CreateCycleDeck(grouped),
		CreateBeatdownDeck(grouped),
		CreateBaitDeck(grouped),
		CreateBridgeSpamDeck(grouped),
		CreateSiegeDeck(grouped),
		CreateSplitLaneDeck(grouped),
	}
}
