// Package handlers, HTTP isteklerini (Request) karşılayıp istemciye yanıt (Response) dönen katmandır.
package handlers

import (
	"database/sql"
	"encoding/json"
	"fmt"
	"myRoyale/apperrors"
	"myRoyale/database"
	"myRoyale/getters"
	"myRoyale/models"
	"myRoyale/services"
	"net/http"
	"strings"
)

// PlayerHandler struct'ı: Dependency Injection (Bağımlılık Enjeksiyonu) amacıyla kullanılır.
// Veritabanı bağlantısını (DB) içinde tutar; böylece handler metodları h.DB üzerinden veritabanına erişebilir.
type PlayerHandler struct {
	DB *sql.DB // Canlı veritabanı hattı
}

func RegisterPlayerRoutes(db *sql.DB) {
	handler := &PlayerHandler{DB: db}

	http.HandleFunc("/player/{tag}/cards", handler.GetCards)
	http.HandleFunc("/player/{tag}/playerStats", handler.GetPlayerStats)
	http.HandleFunc("/player/{tag}/deck", handler.GetDeck)
	http.HandleFunc("/player/{tag}/generate-deck", handler.GenerateDeck)

	fmt.Println("Server running at http://localhost:8081")
}

func (h *PlayerHandler) GetCards(w http.ResponseWriter, r *http.Request) {
	fmt.Println("getCards has worked.")

	tag := r.PathValue("tag")
	tag = strings.ToUpper(tag)
	if len(tag) == 0 {
		fmt.Println("Tag not found.")
		http.Error(w, "Tag not found.", http.StatusBadRequest) // 400 Bad Request
		return
	}

	err := h.SyncPlayer(tag)
	if err != nil {
		apperrors.HandleError(w, err)
		return
	}

	cards, err := database.GetCardsFromDB(h.DB, tag)
	if err != nil {
		apperrors.HandleError(w, err)
		return
	}

	w.Header().Set("Content-Type", "application/json")
	json.NewEncoder(w).Encode(cards)
}

func (h *PlayerHandler) GetPlayerStats(w http.ResponseWriter, r *http.Request) {
	fmt.Println("GetPlayerStats has worked")

	tag := r.PathValue("tag")
	tag = strings.ToUpper(tag)
	if len(tag) == 0 {
		fmt.Println("Tag not found.")
		http.Error(w, "Tag not found.", http.StatusBadRequest) // 400 Bad Request
		return
	}

	err := h.SyncPlayer(tag)
	if err != nil {
		apperrors.HandleError(w, err)
		return
	}

	stats, err := database.GetPlayerFromDB(h.DB, tag)
	if err != nil {
		apperrors.HandleError(w, err)
		return
	}

	w.Header().Set("Content-Type", "application/json")
	json.NewEncoder(w).Encode(stats)

}

func (h *PlayerHandler) SyncPlayer(tag string) error {
	fresh, err := database.IsPlayerFresh(h.DB, tag)
	if err != nil {
		return err
	}
	if fresh {
		fmt.Println("Player data is fresh, reading from DB ⚡")
		if models.IsCardCacheEmpty() == true {
			_, _ = getters.GetPlayerStats(tag)
		}
	} else {
		fmt.Println("Data is stale or missing, fetching from Supercell API 🌐")
		stats, err := getters.GetPlayerStats(tag)
		if err != nil {
			return err
		}

		err = database.SavePlayer(h.DB, stats, tag)
		if err != nil {
			return err
		}

		err = database.SaveCards(h.DB, stats.Cards, tag, models.Deck{Cards: stats.CurrentDeck})
		if err != nil {
			return err
		}
	}

	return nil
}

func (h *PlayerHandler) GetDeck(w http.ResponseWriter, r *http.Request) {
	fmt.Println("GetDeck has worked.")

	tag := r.PathValue("tag")
	tag = strings.ToUpper(tag)
	if len(tag) == 0 {
		fmt.Println("Tag not found.")
		http.Error(w, "Tag not found.", http.StatusBadRequest) // 400 Bad Request
		return
	}

	err := h.SyncPlayer(tag)
	if err != nil {
		apperrors.HandleError(w, err)
		return
	}

	deck, err := database.GetDeckFromDB(h.DB, tag)
	if err != nil {
		apperrors.HandleError(w, err)
		return
	}

	w.Header().Set("Content-Type", "application/json")
	json.NewEncoder(w).Encode(deck)
}

func (h *PlayerHandler) GenerateDeck(w http.ResponseWriter, r *http.Request) {
	fmt.Println("GenerateDeck has worked.")

	tag := r.PathValue("tag")
	tag = strings.ToUpper(tag)
	if len(tag) == 0 {
		fmt.Println("Tag not found.")
		http.Error(w, "Tag not found.", http.StatusBadRequest) // 400 Bad Request
		return
	}

	err := h.SyncPlayer(tag)
	if err != nil {
		apperrors.HandleError(w, err)
		return
	}

	cards, err := database.GetCardsFromDB(h.DB, tag)
	if err != nil {
		apperrors.HandleError(w, err)
		return
	}

	recommendedDeck := services.GenerateAllDecks(cards)

	w.Header().Set("Content-Type", "application/json")
	json.NewEncoder(w).Encode(recommendedDeck)
}
