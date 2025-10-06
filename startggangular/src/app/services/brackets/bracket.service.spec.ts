import { TestBed } from '@angular/core/testing';
import { BracketService, Bracket, BracketNode, UpdateMatchRequest } from './bracket.service';
import { ApiService } from '../api/api.service';
import { of } from 'rxjs';

describe('BracketService', () => {
  let service: BracketService;
  let apiService: jasmine.SpyObj<ApiService>;

  beforeEach(() => {
    const apiSpy = jasmine.createSpyObj('ApiService', ['get', 'post', 'put']);

    TestBed.configureTestingModule({
      providers: [
        BracketService,
        { provide: ApiService, useValue: apiSpy }
      ]
    });
    
    service = TestBed.inject(BracketService);
    apiService = TestBed.inject(ApiService) as jasmine.SpyObj<ApiService>;
  });

  it('should be created', () => {
    expect(service).toBeTruthy();
  });

  it('should get bracket for tournament', () => {
    const mockBracket: Bracket = {
      id: '1',
      tournamentId: 'tournament-1',
      phaseId: 'phase-1',
      format: 'single_elimination',
      nodes: [],
      totalRounds: 3,
      currentRound: 1,
      status: 'active',
      createdAt: new Date(),
      updatedAt: new Date()
    };
    const mockResponse = { data: mockBracket, success: true };
    apiService.get.and.returnValue(of(mockResponse));

    service.getBracket('tournament-1').subscribe(response => {
      expect(response).toEqual(mockResponse);
    });

    expect(apiService.get).toHaveBeenCalledWith('/brackets/tournament/tournament-1', {});
  });

  it('should generate bracket', () => {
    const mockBracket: Bracket = {
      id: '1',
      tournamentId: 'tournament-1',
      phaseId: 'phase-1',
      format: 'single_elimination',
      nodes: [],
      totalRounds: 3,
      currentRound: 1,
      status: 'pending',
      createdAt: new Date(),
      updatedAt: new Date()
    };
    const mockResponse = { data: mockBracket, success: true };
    apiService.post.and.returnValue(of(mockResponse));

    service.generateBracket('tournament-1', 'phase-1').subscribe(response => {
      expect(response).toEqual(mockResponse);
    });

    expect(apiService.post).toHaveBeenCalledWith('/brackets/generate', {
      tournamentId: 'tournament-1',
      phaseId: 'phase-1'
    });
  });

  it('should update match', () => {
    const updateData: UpdateMatchRequest = {
      participant1Score: 2,
      participant2Score: 1,
      winnerId: 'participant-1'
    };
    const mockNode: BracketNode = {
      id: 'node-1',
      phaseId: 'phase-1',
      round: 1,
      position: 1,
      status: 'completed'
    };
    const mockResponse = { data: mockNode, success: true };
    apiService.put.and.returnValue(of(mockResponse));

    service.updateMatch('bracket-1', 'node-1', updateData).subscribe(response => {
      expect(response).toEqual(mockResponse);
    });

    expect(apiService.put).toHaveBeenCalledWith('/brackets/bracket-1/nodes/node-1', updateData);
  });

  it('should get bracket structure', () => {
    const mockBracket: Bracket = {
      id: '1',
      tournamentId: 'tournament-1',
      phaseId: 'phase-1',
      format: 'single_elimination',
      nodes: [
        { id: '1', phaseId: 'phase-1', round: 1, position: 1, status: 'pending' },
        { id: '2', phaseId: 'phase-1', round: 1, position: 2, status: 'pending' },
        { id: '3', phaseId: 'phase-1', round: 2, position: 1, status: 'pending' }
      ],
      totalRounds: 2,
      currentRound: 1,
      status: 'active',
      createdAt: new Date(),
      updatedAt: new Date()
    };

    const structure = service.getBracketStructure(mockBracket);
    
    expect(structure[1]).toHaveLength(2);
    expect(structure[2]).toHaveLength(1);
    expect(structure[1][0].position).toBeLessThan(structure[1][1].position);
  });

  it('should calculate bracket progress', () => {
    const mockBracket: Bracket = {
      id: '1',
      tournamentId: 'tournament-1',
      phaseId: 'phase-1',
      format: 'single_elimination',
      nodes: [
        { id: '1', phaseId: 'phase-1', round: 1, position: 1, status: 'completed' },
        { id: '2', phaseId: 'phase-1', round: 1, position: 2, status: 'completed' },
        { id: '3', phaseId: 'phase-1', round: 2, position: 1, status: 'pending' }
      ],
      totalRounds: 2,
      currentRound: 1,
      status: 'active',
      createdAt: new Date(),
      updatedAt: new Date()
    };

    const progress = service.getBracketProgress(mockBracket);
    expect(progress).toBeCloseTo(66.67, 1);
  });
});