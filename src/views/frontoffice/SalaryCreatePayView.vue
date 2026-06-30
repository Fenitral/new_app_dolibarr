<template>
    <h2>Créer un salaire</h2>
    <form action="">
        <select name="" id="" v-for="s in salaries">Salariees: 
            <option value="">s.nom</option>
        </select>
        <label for="">Montant</label>
        <input type="number">
        <label for="">date debut</label>
        <input type="date" name="" id="">
        <label for="">date fin</label>
        <input type="date" name="" id="">
        <button>Valider</button>
    </form>
</template>
<script setup>
import { ref, computed, onMounted } from 'vue'

const salaries = ref([])

</script>