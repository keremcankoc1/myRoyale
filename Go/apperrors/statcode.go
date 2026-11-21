package apperrors

import (
	"fmt"
	"net/http"
)

type StatCode struct {
	Code           int
	Message        string
	Reason         string `json:"reason"`
	ReasonsMessage string `json:"message"`
}

func (err *StatCode) Error() string {
	if err.Reason != "" {
		return fmt.Sprintf("[%d %s] %s: %s", err.Code, err.Message, err.Reason, err.ReasonsMessage)
	}
	return fmt.Sprintf("[%d %s]", err.Code, err.Message)
}

func HandleError(w http.ResponseWriter, err error) {
	fmt.Println("Error: ", err)

	if statErr, ok := err.(*StatCode); ok {
		http.Error(w, statErr.Error(), statErr.Code)
		return
	}

	http.Error(w, err.Error(), http.StatusInternalServerError)
}
