from django.db import models
from django.utils import timezone

class Project(models.Model):
    # Les choix stricts du cahier des charges
    AXES_CHOICES = [
        ('Santé', 'Santé'),
        ('Éducation', 'Éducation'),
        ('Développement communautaire', 'Développement communautaire'),
        ('Développement durable', 'Développement durable'),
        ('Sport', 'Sport'),
        ('Culture', 'Culture'),
        ('Sociale', 'Sociale'),
        ('Demande individuelle', 'Demande individuelle'),
    ]

    STATUT_CHOICES = [
        ('Reçu', 'Reçu'),
        ('En étude', 'En étude'),
        ('Retenu', 'Retenu'),
        ('Non retenu', 'Non retenu'),
    ]

    reference = models.CharField(max_length=20, unique=True, editable=False) # Numéro d'ordre
    date_reception = models.DateField(default=timezone.now)
    structure_porteuse = models.CharField(max_length=255)
    objet = models.TextField() # Objet / Titre du projet
    axe_strategique = models.CharField(max_length=100, choices=AXES_CHOICES)
    cout_total = models.DecimalField(max_digits=15, decimal_places=2)
    budget_sollicite = models.DecimalField(max_digits=15, decimal_places=2)
    statut = models.CharField(max_length=50, choices=STATUT_CHOICES, default='Reçu')
    document = models.FileField(upload_to='demandes_docs/', null=True, blank=True)

    def save(self, *args, **kwargs):
        if not self.reference:
            last_project = Project.objects.all().order_by('id').last()
            if not last_project:
                self.reference = 'AFSAR-0001'
            else:
                last_id = last_project.id
                self.reference = f'AFSAR-{str(last_id + 1).zfill(4)}'
        super(Project, self).save(*args, **kwargs)

    def __str__(self):
        return f"{self.reference} - {self.objet[:30]}"

class Evaluation(models.Model):
    project = models.ForeignKey(Project, on_delete=models.CASCADE, related_name='evaluations')
    
    # Infos sur la commission
    evaluateur = models.CharField(max_length=255, default='Anonyme')
    date_commission = models.DateField(default=timezone.now)

    # 1. Alignement stratégique (40% de 20 = 8 points max)
    pertinence = models.IntegerField(default=1) # 1 à 4
    caractere_transversal = models.IntegerField(default=0) # 0, 1 ou 2

    # 2. Impact et durabilité (40% de 20 = 8 points max)
    coherence_priorites = models.IntegerField(default=1) # 1 à 4
    nombre_beneficiaires = models.IntegerField(default=1) # 1 à 4
    durabilite = models.IntegerField(default=1) # 1 à 4

    # 3. Critères transversaux (20% de 20 = 4 points max)
    genre_inclusion = models.IntegerField(default=1) # 1 à 4
    innovation = models.IntegerField(default=1) # 1 à 4

    # Résultats calculés
    score_final = models.FloatField(default=0.0, editable=False) # Sur 20
    est_eligible = models.BooleanField(default=False, editable=False)
    commentaire = models.TextField(blank=True)
    date_evaluation = models.DateTimeField(auto_now_add=True)

    def save(self, *args, **kwargs):
        # Calcul des points selon les pondérations du cahier des charges
        # Alignement (Max 6 points bruts -> ramenés sur 8 points pondérés)
        score_alignement = ((self.pertinence + self.caractere_transversal) / 6.0) * 8.0
        
        # Impact (Max 12 points bruts -> ramenés sur 8 points pondérés)
        score_impact = ((self.coherence_priorites + self.nombre_beneficiaires + self.durabilite) / 12.0) * 8.0
        
        # Transversal (Max 8 points bruts -> ramenés sur 4 points pondérés)
        score_transversal = ((self.genre_inclusion + self.innovation) / 8.0) * 4.0

        # Note finale sur 20 et statut d'éligibilité
        self.score_final = round(score_alignement + score_impact + score_transversal, 2)
        self.est_eligible = self.score_final >= 12.0
        
        super(Evaluation, self).save(*args, **kwargs)

    def __str__(self):
        return f"Évaluation de {self.project.reference} - {self.score_final}/20"