import { TestBed } from '@angular/core/testing';
import { WebSocketService } from './websocket.service';
import { AuthService } from '../auth/auth.service';
import { of } from 'rxjs';

// Mock Socket.IO
const mockSocket = {
  connected: false,
  on: jasmine.createSpy('on'),
  emit: jasmine.createSpy('emit'),
  disconnect: jasmine.createSpy('disconnect')
};

// Mock io function
(global as any).io = jasmine.createSpy('io').and.returnValue(mockSocket);

describe('WebSocketService', () => {
  let service: WebSocketService;
  let authService: jasmine.SpyObj<AuthService>;

  beforeEach(() => {
    const authSpy = jasmine.createSpyObj('AuthService', ['getToken'], {
      currentUser$: of(null)
    });

    TestBed.configureTestingModule({
      providers: [
        WebSocketService,
        { provide: AuthService, useValue: authSpy }
      ]
    });
    
    service = TestBed.inject(WebSocketService);
    authService = TestBed.inject(AuthService) as jasmine.SpyObj<AuthService>;
  });

  it('should be created', () => {
    expect(service).toBeTruthy();
  });

  it('should not be connected initially', () => {
    expect(service.isConnected()).toBeFalsy();
  });

  it('should join tournament room', () => {
    mockSocket.connected = true;
    service.joinTournamentRoom('tournament-1');
    expect(mockSocket.emit).toHaveBeenCalledWith('join:tournament', { tournamentId: 'tournament-1' });
  });

  it('should leave tournament room', () => {
    mockSocket.connected = true;
    service.leaveTournamentRoom('tournament-1');
    expect(mockSocket.emit).toHaveBeenCalledWith('leave:tournament', { tournamentId: 'tournament-1' });
  });

  it('should join match room', () => {
    mockSocket.connected = true;
    service.joinMatchRoom('match-1');
    expect(mockSocket.emit).toHaveBeenCalledWith('join:match', { matchId: 'match-1' });
  });

  it('should leave match room', () => {
    mockSocket.connected = true;
    service.leaveMatchRoom('match-1');
    expect(mockSocket.emit).toHaveBeenCalledWith('leave:match', { matchId: 'match-1' });
  });

  it('should send message', () => {
    mockSocket.connected = true;
    service.sendMessage('test:event', { data: 'test' });
    expect(mockSocket.emit).toHaveBeenCalledWith('test:event', { data: 'test' });
  });

  it('should disconnect', () => {
    service.disconnect();
    expect(mockSocket.disconnect).toHaveBeenCalled();
  });
});