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

func CreateDeck(cards []models.Card) models.Deck {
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

	var win_condition models.Card
	var small_spell models.Card
	var big_spell models.Card
	var air_defense1 models.Card
	var air_defense2 models.Card
	var mini_tank models.Card
	var heavy_tank models.Card
	var buildOrKiller models.Card
	var cycleOrSwarm models.Card

	var deck models.Deck
	var first3slot []models.Card

	var champCount int
	var evoCount int

	for i := 0; i < len(allCards); i++ {
		switch allCards[i].Role {
		case "win_condition":
			// Yeni bulunan card gerçekten win_condition olmalı mı?
			win_condition = SelectCard(win_condition, allCards[i])
		case "small_spell":
			small_spell = SelectCard(small_spell, allCards[i])
		case "big_spell":
			big_spell = SelectCard(big_spell, allCards[i])
		case "air_defense":
			if SelectCard(air_defense1, allCards[i]).Name == allCards[i].Name {
				air_defense2 = air_defense1 // Eski 1. kartı 2. sıraya kaydır
				air_defense1 = allCards[i]  // Yeni şampiyonu 1. sıraya oturt
			} else {
				air_defense2 = SelectCard(air_defense2, allCards[i]) // 1.'yi geçemediyse 2.'lik için yarıştır!
			}
		case "mini_tank":
			mini_tank = SelectCard(mini_tank, allCards[i])
		case "heavy_tank":
			heavy_tank = SelectCard(heavy_tank, allCards[i])
		case "building", "tank_killer":
			buildOrKiller = SelectCard(buildOrKiller, allCards[i])
		case "cycle", "swarm":
			if allCards[i].ElixirCost <= 3 {
				cycleOrSwarm = SelectCard(cycleOrSwarm, allCards[i])
			}
		}
	}

	if win_condition.ElixirCost >= 6 {
		deck.Cards = append(deck.Cards, win_condition, small_spell, big_spell, air_defense1, air_defense2, mini_tank, buildOrKiller, cycleOrSwarm)
	} else if win_condition.ElixirCost < 6 {
		deck.Cards = append(deck.Cards, win_condition, small_spell, big_spell, air_defense1, air_defense2, heavy_tank, buildOrKiller, cycleOrSwarm)
	}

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
	for _, card := range first3slot {
		if slot0.Name == "" && (card.EvolutionLevel == 1 || card.EvolutionLevel == 3) {
			slot0 = card
		} else if slot1.Name == "" && (card.EvolutionLevel == 2 || card.EvolutionLevel == 3 || card.Rarity == "champion") {
			slot1 = card
		} else {
			slot2 = card // 1. veya 2. koltuk zaten doluysa, kalan 3. özel kart (2. Evo veya 2. Champ) buraya oturur!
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
